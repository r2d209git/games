{
const M=window.META,$=s=>document.querySelector(s),B=document.body;
const h=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nf=n=>Number(n).toLocaleString('ko-KR');
const CAT=Object.fromEntries(M.cats.map(c=>[c.id,c])),GN=Object.fromEntries(M.groups);
const TV={r:'희귀 차량',m:'주문차·부품',u:'희귀 여부 불확실',c:'그 밖의 차량'},TW={r:'특별 총기·무기',u:'특별 여부 불확실',c:'기본 무기'};
const ST=['위치가 불확실해요','한 자료에만 있어요','두 자료가 겹쳐요'];
const KEY='leonida-map-1';
let P=[],SJ=[],SK={},BYK={},IDX={},PC={};
// ---------- 저장
let store={found:{},ops:{},cats:null,vt:'rmuc',wt:'ruc',hide:false,unsure:true};
try{Object.assign(store,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch{}
const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify(store))}catch{}};
const S={cats:new Set(store.cats||M.cats.map(c=>c.id)),only:null,q:'',sel:-1,list:null};
const F=new Set(Object.keys(store.found));
let sync='이 기기에만 저장돼요',db=null,uid='',busy=false,again=false,tm=0;
function mark(i,on){const p=P[i];on?F.add(p.i):F.delete(p.i);store.found=Object.fromEntries([...F].map(k=>[k,1]));(store.ops[p.c]??={})[p.i]=on?1:0;keep();clearTimeout(tm);tm=setTimeout(push,900);S.dirty=true;refilter();}
async function push(){
  if(!db)return;if(busy){again=true;return}busy=true;
  try{for(const c of Object.keys(store.ops)){
    const ops={...store.ops[c]};if(!Object.keys(ops).length){delete store.ops[c];continue}
    const ref=db.doc('data/users/'+uid+'/'+c),sn=await ref.get();
    if(sn.metadata?.fromCache)throw 0;
    const set=new Set(sn.exists?(sn.data().ids||[]):[]);
    for(const k in ops)ops[k]?set.add(k):set.delete(k);
    await ref.set({ids:[...set]});
    for(const k in ops)if(store.ops[c]?.[k]===ops[k])delete store.ops[c][k];
    if(store.ops[c]&&!Object.keys(store.ops[c]).length)delete store.ops[c];
    keep();
  }sync='내 계정에 저장돼 다른 기기에서도 이어져요'}
  catch{sync='지금은 이 기기에만 저장했어요. 다음에 열 때 다시 올려요'}
  busy=false;if(B.dataset.view==='mine')mine();if(again){again=false;push()}
}
async function cloud(){
  try{
    const c=window.claude;if(!c?.use)return;
    const [d,u]=await Promise.all([c.use('db'),c.use('user')]);if(!d||!u)return;
    const id=await u.id();if(!id)return;
    const q=await d.collection('data/users/'+id).get();
    if(q.metadata?.fromCache)return;
    db=d;uid=id;const cloudSet=new Set();q.docs.forEach(x=>(x.data()?.ids||[]).forEach(k=>cloudSet.add(k)));
    // 이 기기에만 있던 표시는 올릴 목록에 넣는다
    for(const k of F)if(!cloudSet.has(k)&&IDX[k]!=null){const p=P[IDX[k]];if(store.ops[p.c]?.[k]!==0&&!store.seen)(store.ops[p.c]??={})[k]=1}
    F.clear();cloudSet.forEach(k=>F.add(k));for(const g of Object.values(store.ops))for(const k in g)g[k]?F.add(k):F.delete(k);
    store.seen=1;store.found=Object.fromEntries([...F].map(k=>[k,1]));keep();
    sync='내 계정에 저장돼 다른 기기에서도 이어져요';refilter();if(Object.keys(store.ops).length)push();if(B.dataset.view==='mine')mine();
  }catch{}
}
// ---------- 자료 읽기
const got={},LB={'points.json':1951963,'base.json':935446,'stats.json':106034};
async function load(f){
  const r=await fetch(f);if(!r.ok)throw Error(f);
  if(!r.body?.getReader)return r.json();
  const rd=r.body.getReader(),ch=[];for(;;){const{done,value}=await rd.read();if(done)break;ch.push(value);got[f]=(got[f]||0)+value.length;prog()}
  return JSON.parse(await new Blob(ch).text());
}
function prog(){const a=Object.values(got).reduce((x,y)=>x+y,0),t=Object.values(LB).reduce((x,y)=>x+y,0);$('#lb').style.width=Math.min(100,a/t*100)+'%';$('#ln').textContent=nf(Math.round(a/1024))+' KB 받음'}
// ---------- 지도
const cv=$('#map'),cx=cv.getContext('2d'),stage=$('#stage');
const V={x:512,y:512,s:1},W={w:0,h:0,d:1};let minS=.2;const maxS=36;
const col={};function colors(){const cs=getComputedStyle(document.documentElement),e=document.createElement('i');stage.append(e);
  for(const k of['sea','shallow','land','sand','urban','park','road','hwy','edge','rail','ink','card','hot','bg','event','money','loot','collect','gear','play','wild','revent','rmoney','rloot','rcollect','rgear','rplay','rwild']){e.style.color=`var(--${k})`;col[k]=getComputedStyle(e).color}e.remove();SP.clear();cache=null}
const LAY={},TILE=1280;let cache=null;const SP=new Map();
function build(base){
  for(const[l,rs]of base){
    let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;const r0=rs[0];for(let i=0;i<r0.length;i+=2){const a=r0[i],b=r0[i+1];if(a<x0)x0=a;if(a>x1)x1=a;if(b<y0)y0=b;if(b>y1)y1=b}
    const line=!['land','sand','urban','park','shallow'].includes(l),k=line?((x0+x1)/2/TILE|0)+','+((y0+y1)/2/TILE|0):'a';
    const t=(LAY[l]??={})[k]??={p:new Path2D,b:[1e9,1e9,-1e9,-1e9]},p=t.p;
    t.b=[Math.min(t.b[0],x0),Math.min(t.b[1],y0),Math.max(t.b[2],x1),Math.max(t.b[3],y1)];
    for(const r of rs){p.moveTo(r[0],r[1]);for(let i=2;i<r.length;i+=2)p.lineTo(r[i],r[i+1]);if(!line)p.closePath()}
  }
}
function paintBase(){
  const mg=.22,w=Math.ceil(W.w*(1+2*mg)),hh=Math.ceil(W.h*(1+2*mg)),c=cache?.c||document.createElement('canvas');
  c.width=w*W.d;c.height=hh*W.d;const g=c.getContext('2d'),k=V.s/10;
  g.fillStyle=col.sea;g.fillRect(0,0,c.width,c.height);
  g.setTransform(k*W.d,0,0,k*W.d,(w/2-V.x*V.s)*W.d,(hh/2-V.y*V.s)*W.d);
  const X0=(V.x-w/2/V.s)*10,X1=(V.x+w/2/V.s)*10,Y0=(V.y-hh/2/V.s)*10,Y1=(V.y+hh/2/V.s)*10;
  const each=(l,f)=>{for(const t of Object.values(LAY[l]||{}))if(t.b[2]>X0&&t.b[0]<X1&&t.b[3]>Y0&&t.b[1]<Y1)f(t.p)};
  const fill=(l,c)=>{g.fillStyle=c;each(l,p=>g.fill(p,'evenodd'))},line=(l,c,px)=>{g.strokeStyle=c;g.lineWidth=px/k;each(l,p=>g.stroke(p))};
  g.lineJoin=g.lineCap='round';
  fill('shallow',col.shallow);fill('land',col.land);fill('sand',col.sand);fill('park',col.park);fill('urban',col.urban);line('land',col.edge,Math.min(1.6,.6+V.s*.1));
  const s=V.s,wd=a=>Math.max(.5,Math.min(a*s,a*18));
  if(s>5)line('minor',col.road,wd(.16));if(s>2.2)line('street',col.road,wd(.24));line('rail',col.rail,s>4?1.2:.6);
  line('main',col.road,Math.max(.8,wd(.36)));line('highway',col.hwy,Math.max(1.4,wd(.5)));
  cache={c,x:V.x,y:V.y,s:V.s,w,h:hh};
}
let shown=[],CL=null,CLz=null,hits=[],raf=0,idle=0,moving=false;
const X=p=>(p.X-V.x)*V.s+W.w/2,Y=p=>(p.Y-V.y)*V.s+W.h/2;
function cluster(){
  const z=Math.floor(Math.log2(V.s)*2)/2;if(CL&&CLz===z)return;CLz=z;
  const cell=58/2**z,m=new Map();
  for(const i of shown){const p=P[i],k=Math.floor(p.X/cell)*4096+Math.floor(p.Y/cell);let c=m.get(k);if(!c)m.set(k,c={n:0,x:0,y:0,a:[],g:{}});c.n++;c.x+=p.X;c.y+=p.Y;c.a.push(i);const g=CAT[p.c].group;c.g[g]=(c.g[g]||0)+1}
  // 이웃 칸의 묶음이 화면에서 겹치면 합친다
  const ord=[...m].sort((a,b)=>b[1].n-a[1].n),lim=40/2**z;
  for(const[k,c]of ord){if(c.dead)continue;for(const dk of[-4097,-4096,-4095,-1,1,4095,4096,4097]){const o=m.get(k+dk);if(!o||o===c||o.dead||o.n>c.n)continue;
    if(Math.hypot(o.x/o.n-c.x/c.n,o.y/o.n-c.y/c.n)<lim){c.n+=o.n;c.x+=o.x;c.y+=o.y;c.a.push(...o.a);for(const g in o.g)c.g[g]=(c.g[g]||0)+o.g[g];o.dead=1}}}
  CL=[...m.values()].filter(c=>!c.dead);for(const c of CL){c.X=c.x/c.n;c.Y=c.y/c.n;c.t=Object.entries(c.g).sort((a,b)=>b[1]-a[1])}
}
function sprite(cat,rare,found,big,un){
  const k=cat+rare+found+big+un;let c=SP.get(k);if(c)return c;
  const r=big?19:13,q=(r+6)*2;c=document.createElement('canvas');c.width=c.height=q*W.d;c.q=q;const g=c.getContext('2d');g.scale(W.d,W.d);g.translate(q/2,q/2);
  g.globalAlpha=found&&!big?.5:1;g.shadowColor='#0007';g.shadowBlur=3;g.shadowOffsetY=1;
  g.beginPath();if(rare)for(let i=0;i<8;i++){const a=i*Math.PI/4+Math.PI/8;g.lineTo(Math.cos(a)*(r+4),Math.sin(a)*(r+4))}else g.arc(0,0,r+2,0,7);g.closePath();g.fillStyle=rare?col.hot:'#fff';g.fill();g.shadowColor='transparent';
  if(rare){g.beginPath();g.arc(0,0,r+1,0,7);g.fillStyle='#fff';g.fill()}
  g.beginPath();g.arc(0,0,r,0,7);g.fillStyle=col[CAT[cat].group];g.fill();
  if(un){g.setLineDash([3,3]);g.lineWidth=2;g.strokeStyle='#fff';g.beginPath();g.arc(0,0,r-2,0,7);g.stroke();g.setLineDash([])}
  g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.font=`700 ${big?19:14}px "IBM Plex Sans KR","Noto Sans KR",sans-serif`;
  if(found){g.lineWidth=3;g.strokeStyle='#fff';g.lineCap='round';g.beginPath();g.moveTo(-6,0);g.lineTo(-1.5,5);g.lineTo(7,-5);g.stroke()}else g.fillText(CAT[cat].ch,0,1);
  SP.set(k,c);return c;
}
const pinS=(p,big)=>sprite(p.c,p.h==='r'?1:0,F.has(p.i)?1:0,big?1:0,p.s===0?1:0);
function draw(){
  raf=0;if(!P.length||!W.w)return;
  const r=cache&&V.s/cache.s,off=cache&&Math.max(Math.abs(V.x-cache.x)*V.s/W.w,Math.abs(V.y-cache.y)*V.s/W.h);
  if(!cache||cache.w!==Math.ceil(W.w*1.44)||(!moving&&(r!==1||off>.2))||r>2.2||r<.45||off>.6)paintBase();
  const g=cx;g.setTransform(W.d,0,0,W.d,0,0);g.fillStyle=col.sea;g.fillRect(0,0,W.w,W.h);
  const q=V.s/cache.s;g.drawImage(cache.c,W.w/2+(cache.x-V.x)*V.s-cache.w*q/2,W.h/2+(cache.y-V.y)*V.s-cache.h*q/2,cache.w*q,cache.h*q);
  g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
  cluster();hits=[];
  for(const c of CL){const a=X(c),b=Y(c);if(a<-30||b<-30||a>W.w+30||b>W.h+30)continue;
    if(c.n===1){const p=P[c.a[0]],s=pinS(p);g.drawImage(s,a-s.q/2,b-s.q/2,s.q,s.q);hits.push([a,b,18,c])}
    else{const R=Math.min(22,11+Math.log2(c.n)*1.15);let r0=-Math.PI/2;g.beginPath();g.arc(a,b,R+1.5,0,7);g.fillStyle=col.card;g.fill();
      for(const[k,n]of c.t){const r1=r0+n/c.n*Math.PI*2;g.beginPath();g.arc(a,b,R-1.5,r0,r1);g.lineWidth=5;g.strokeStyle=col['r'+k]||col[k];g.stroke();r0=r1}
      g.fillStyle=col.ink;g.font=`700 ${c.n>999?12:13}px "IBM Plex Sans KR","Noto Sans KR",sans-serif`;g.fillText(c.n,a,b+1);hits.push([a,b,R+4,c])}}
  for(const[n,mx,my,,lv]of M.labels){if(lv===1&&V.s<1.6||lv===2&&V.s<4)continue;const a=((mx+16384)/32-V.x)*V.s+W.w/2;let b=((16384-my)/32-V.y)*V.s+W.h/2;if(a<-60||b<-20||a>W.w+60||b>W.h+20)continue;
    const fs=lv?14:16,w=n.length*fs*.46;for(const t of hits)if(Math.abs(t[0]-a)<w+t[2]-6&&Math.abs(t[1]-b)<t[2]+4)b=t[1]+t[2]+8;
    g.font=`${lv?500:700} ${fs}px "IBM Plex Sans KR","Noto Sans KR",sans-serif`;g.lineWidth=4;g.strokeStyle=col.card;g.globalAlpha=.9;g.strokeText(n,a,b);g.globalAlpha=1;g.fillStyle=col.ink;g.fillText(n,a,b)}
  if(S.sel>=0){const p=P[S.sel],a=X(p),b=Y(p),s=pinS(p,1);g.beginPath();g.arc(a,b,27,0,7);g.lineWidth=4;g.strokeStyle=col.hot;g.stroke();g.drawImage(s,a-s.q/2,b-s.q/2,s.q,s.q)}
}
const redraw=()=>{raf||=requestAnimationFrame(draw)};
function move(){moving=true;clearTimeout(idle);idle=setTimeout(()=>{moving=false;redraw();counted()},140);redraw()}
function clamp(){V.s=Math.max(minS,Math.min(maxS,V.s));V.x=Math.max(60,Math.min(964,V.x));V.y=Math.max(20,Math.min(1004,V.y))}
function zoom(f,a=W.w/2,b=W.h/2){const mx=V.x+(a-W.w/2)/V.s,my=V.y+(b-W.h/2)/V.s;V.s*=f;clamp();V.x=mx-(a-W.w/2)/V.s;V.y=my-(b-W.h/2)/V.s;clamp();move()}
function fit(list,pad=60){
  let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const i of list){const p=P[i];a=Math.min(a,p.X);c=Math.max(c,p.X);b=Math.min(b,p.Y);d=Math.max(d,p.Y)}
  if(a>c)return;const top=110,bot=S.sel>=0||S.list?W.h*.3:40;V.s=Math.min((W.w-pad)/Math.max(c-a,2),(W.h-top-bot-20)/Math.max(d-b,2),16);clamp();V.x=(a+c)/2;V.y=(b+d)/2+(bot-top)/2/V.s;clamp();move()}
function size(){const r=stage.getBoundingClientRect();if(!r.width)return;W.w=r.width;W.h=r.height;W.d=Math.min(2,window.devicePixelRatio||1);cv.width=W.w*W.d;cv.height=W.h*W.d;minS=Math.min(W.w/900,W.h/900)*.8;SP.clear();redraw()}
const pt=new Map();let pin=null,drag=0,lastTap=0;
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture?.(e.pointerId);pt.set(e.pointerId,[e.offsetX,e.offsetY]);drag=pt.size>1?99:0;if(pt.size===2){const[a,b]=[...pt.values()];pin=Math.hypot(a[0]-b[0],a[1]-b[1])}hideRes()});
cv.addEventListener('pointermove',e=>{const o=pt.get(e.pointerId);if(!o)return;const n=[e.offsetX,e.offsetY];
  if(pt.size===1){drag+=Math.abs(n[0]-o[0])+Math.abs(n[1]-o[1]);if(drag>6){V.x-=(n[0]-o[0])/V.s;V.y-=(n[1]-o[1])/V.s;clamp();move()}pt.set(e.pointerId,n)}
  else{const A=[...pt.values()],m0=[(A[0][0]+A[1][0])/2,(A[0][1]+A[1][1])/2];pt.set(e.pointerId,n);const C=[...pt.values()],m1=[(C[0][0]+C[1][0])/2,(C[0][1]+C[1][1])/2],d=Math.hypot(C[0][0]-C[1][0],C[0][1]-C[1][1]);V.x-=(m1[0]-m0[0])/V.s;V.y-=(m1[1]-m0[1])/V.s;if(pin>0&&d>0)zoom(d/pin,m1[0],m1[1]);pin=d}});
const up=e=>{if(!pt.has(e.pointerId))return;pt.delete(e.pointerId);if(e.type==='pointerup'&&drag<=6&&!pt.size)tap(e.offsetX,e.offsetY)};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
cv.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*(e.deltaMode?.05:.0022)),e.offsetX,e.offsetY)},{passive:false});
cv.addEventListener('keydown',e=>{const k=e.key,d=80/V.s;if(k==='ArrowLeft')V.x-=d;else if(k==='ArrowRight')V.x+=d;else if(k==='ArrowUp')V.y-=d;else if(k==='ArrowDown')V.y+=d;else if(k==='+'||k==='=')return zoom(1.5);else if(k==='-')return zoom(1/1.5);else return;e.preventDefault();clamp();move()});
$('#zi').onclick=()=>zoom(2);$('#zo').onclick=()=>zoom(.5);
function tap(a,b){
  let m=null;for(const t of hits){const d=Math.hypot(t[0]-a,t[1]-b);if(d<t[2]+8&&(!m||d<m[0]))m=[d,t[3]]}
  if(!m){const n=Date.now();if(n-lastTap<320)zoom(2,a,b);lastTap=n;return close()}
  const c=m[1];if(c.n===1)return open1(c.a[0]);
  const xs=c.a.map(i=>P[i].X),ys=c.a.map(i=>P[i].Y),sp=Math.max(Math.max(...xs)-Math.min(...xs),Math.max(...ys)-Math.min(...ys));
  if(V.s>=maxS*.95||sp<.35)return openList(c.a,'여기에 모인 '+c.n+'곳');
  fit(c.a,W.w*.35);
}
// ---------- 고르기
const ok=p=>{
  if(S.only)return S.only.set.has(p.i)&&!(store.hide&&F.has(p.i));
  if(!S.cats.has(p.c)||store.hide&&F.has(p.i)||!store.unsure&&p.s===0)return false;
  if(p.c==='vehicle')return store.vt.includes(p.h);if(p.c==='weapon')return store.wt.includes(p.h);return true};
function refilter(){shown=[];for(let i=0;i<P.length;i++)if(ok(P[i]))shown.push(i);CL=null;redraw();counted();chips()}
const inView=()=>shown.filter(i=>{const a=X(P[i]),b=Y(P[i]);return a>=0&&b>=0&&a<=W.w&&b<=W.h});
function counted(){const n=P.length?inView().length:0;$('#count').textContent=S.only?`${S.only.t} ${nf(shown.length)}곳, 그만 보기`:`화면 안 ${nf(n)}곳 목록`}
$('#count').onclick=()=>{if(S.only){S.only=null;return refilter()}const a=inView();openList(a,`화면 안 ${nf(a.length)}곳`)};
const save=()=>{store.cats=S.cats.size===M.cats.length?null:[...S.cats];keep()};
const all=()=>M.cats.map(c=>c.id);
const PRE=[['전체',all(),'rmuc','ruc'],['이벤트',['event','side']],['희귀 차량',['vehicle'],'r'],['특별 총기',['weapon'],0,'r'],['금고·강도',['safe','bank','gang','smash','payday','store','towatm','kittylab']],['줍는 파밍',M.cats.filter(c=>c.group==='loot').map(c=>c.id)],['이스터에그',['easteregg']],['수집 카드',['card']],['운석',['meteorite']],['사냥·낚시',['hunting','fishing']],['스턴트',['stunt','bridge','knife','basejump']]];
const isPre=p=>!S.only&&S.cats.size===p[1].length&&p[1].every(c=>S.cats.has(c))&&(!S.cats.has('vehicle')||store.vt===(p[2]||'rmuc'))&&(!S.cats.has('weapon')||store.wt===(p[3]||'ruc'));
function chips(){$('#chips').innerHTML=PRE.map((p,i)=>`<button class="chip" data-pre="${i}" aria-pressed="${isPre(p)}">${p[0]}</button>`).join('')}
function preset(i,ft){const p=PRE[i];S.only=null;S.cats=new Set(p[1]);if(p[1].includes('vehicle'))store.vt=p[2]||'rmuc';if(p[1].includes('weapon'))store.wt=p[3]||'ruc';save();close();refilter();if(ft)fit(shown);filter()}
$('#chips').onclick=e=>{const b=e.target.closest('[data-pre]');if(b)preset(+b.dataset.pre,1)};
function filter(){
  const sub=(t,on,k,id)=>`<div class="sub">${Object.entries(t).map(([a,n])=>`<label class="c"><input type="checkbox" id="${id}${a}" data-${k}="${a}" ${on.includes(a)?'checked':''}><span>${n}</span><span>${nf(PC[id+a]||0)}</span></label>`).join('')}</div>`;
  $('#vfilter').innerHTML=`<h2>무엇을 볼까요</h2><p class="lead">고른 종류만 지도에 나와요.</p>
<div class="act" style="margin:0 0 12px"><button class="btn p" data-a="done">지도에서 ${nf(shown.length)}곳 보기</button><button class="btn" data-a="all">모두 켜기</button><button class="btn" data-a="none">모두 끄기</button></div>
<label class="c" style="grid-template-columns:24px 1fr"><input type="checkbox" id="fhide" data-a="hide" ${store.hide?'checked':''}><span>찾은 것은 숨기기</span></label>
<label class="c" style="grid-template-columns:24px 1fr"><input type="checkbox" id="funs" data-a="unsure" ${store.unsure?'checked':''}><span>위치가 불확실한 곳도 보기 (${nf(M.status[0]||0)})</span></label>
${M.groups.map(([g,n])=>{const cs=M.cats.filter(c=>c.group===g),on=cs.every(c=>S.cats.has(c.id));return`<div class="grp"><div><b>${n}</b><button class="lnk" data-g="${g}" data-on="${on?1:''}">${on?'모두 끄기':'모두 켜기'}</button></div>${cs.map(c=>`<label class="c"><input type="checkbox" id="c-${c.id}" data-c="${c.id}" ${S.cats.has(c.id)?'checked':''}><i class="g" style="background:var(--${g});font-style:normal">${c.ch}</i><span>${h(c.name)}</span><span>${nf(c.n)}</span></label>${S.cats.has(c.id)?c.id==='vehicle'?sub(TV,store.vt,'vt','v-'):c.id==='weapon'?sub(TW,store.wt,'wt','w-'):'':''}`).join('')}</div>`}).join('')}`;
}
$('#vfilter').addEventListener('change',e=>{const d=e.target.dataset,on=e.target.checked,id=e.target.id;S.only=null;
  if(d.c)on?S.cats.add(d.c):S.cats.delete(d.c);if(d.vt)store.vt=[...'rmuc'].filter(k=>k===d.vt?on:store.vt.includes(k)).join('');if(d.wt)store.wt=[...'ruc'].filter(k=>k===d.wt?on:store.wt.includes(k)).join('');if(d.a==='hide')store.hide=on;if(d.a==='unsure')store.unsure=on;
  save();refilter();filter();document.getElementById(id)?.focus({preventScroll:true})});
$('#vfilter').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(d.a==='done')return go('map');S.only=null;
  if(d.a==='all'){S.cats=new Set(all());store.vt='rmuc';store.wt='ruc'}if(d.a==='none')S.cats.clear();if(d.g)M.cats.filter(c=>c.group===d.g).forEach(c=>d.on?S.cats.delete(c.id):S.cats.add(c.id));save();refilter();filter()});
// ---------- 성능
const MV=[['포장도로 점수',900,'r',0],['험로 점수',900,'r',1],['속도',10,'v',0],['가속',10,'v',1],['포장도로 핸들링',10,'v',2],['험로 핸들링',10,'v',3],['튼튼함',10,'v',4],['판매가',0,'m',0],['등록비',0,'m',1]];
const MW=[['공격력',10,'v',0],['정확도',10,'v',1],['사거리',10,'v',2],['조작성',10,'v',3],['탄창',0,'g'],['가격',0,'m',0]];
const own=(j,m)=>m[2]==='g'?j.g??null:j[m[2]]?.[m[3]]??null;
const val=(j,m)=>{let v=own(j,m);if(v!=null)return[v,0];if(m[2]!=='m'&&j.d&&SK[j.d]){v=own(SK[j.d],m);if(v!=null)return[v,1]}return[null,0]};
const fmt=(v,m)=>v==null?'모름':/가|비$/.test(m[0])&&m[1]===0&&m[0]!=='탄창'?'$'+nf(v):m[1]===10?v.toFixed(1):nf(v);
const nm=j=>(j.b&&!j.n.startsWith(j.b)?j.b+' ':'')+j.n;
const hasS=j=>(j.t==='v'?MV:MW).some(m=>val(j,m)[0]!=null);
const QS={w:'The Games Wiki가 옮긴 게임 화면 수치',g:'gta6spot 자료의 게임 화면 속도'};
function statBox(j){
  const L=j.t==='v'?MV:MW;if(!hasS(j))return`<h3 style="font-size:17px;margin:14px 0 4px">성능</h3><p>이 ${j.t==='v'?'차량':'무기'}의 수치를 공개한 출처를 찾지 못해 비워 뒀어요.</p>`;
  let any=0;const rows=L.map(m=>{const[v,b]=val(j,m);any|=b;if(v==null)return'';return m[1]?`<div class="m${b?' base':''}"><span>${m[0]}</span><i><u style="width:${Math.min(100,v/m[1]*100)}%"></u></i><b>${fmt(v,m)}</b></div>`:`<div class="m"><span>${m[0]}</span><span></span><b style="justify-self:end;white-space:nowrap">${fmt(v,m)}</b></div>`}).join('');
  return`<h3 style="font-size:17px;margin:14px 0 4px">성능</h3>${rows}<p class="src">${QS[j.q]||'The Games Wiki가 옮긴 게임 화면 수치'}${any?`. 빗금 막대는 기본 모델 ${h(SK[j.d].n)}의 수치예요`:''}${j.x?`. 다른 출처는 ${h(j.x)}로 적었어요`:''}.</p>`;
}
const C={t:'v',rare:true,k:'',m:0,q:'',n:40,pick:[]};
function stats(){
  const L=C.t==='v'?MV:MW,A=SJ.filter(j=>j.t===C.t),ks=[...new Set(A.map(j=>j.k).filter(Boolean))];if(C.m>=L.length)C.m=0;
  $('#vstats').innerHTML=`<h2>성능 비교</h2><p class="lead">게임 화면의 수치를 공개 위키가 옮긴 값이에요. 실제로 달려 잰 최고 속도와 총의 연사 속도는 믿을 만한 숫자를 찾지 못해 넣지 않았어요.</p>
<div class="seg"><button data-t="v" aria-pressed="${C.t==='v'}">차량</button><button data-t="w" aria-pressed="${C.t==='w'}">총기</button></div>
<div class="ctl"><select id="sr" aria-label="희귀 여부"><option value="1">${C.t==='v'?'희귀 차량만':'특별 총기만'}</option><option value="0">기본 모델까지 모두</option></select><select id="sk" aria-label="종류"><option value="">모든 종류</option>${ks.map(k=>`<option>${h(k)}</option>`).join('')}</select><select id="sm" aria-label="정렬 기준">${L.map((m,i)=>`<option value="${i}">${m[0]} 순</option>`).join('')}</select><input id="sq" type="search" placeholder="이름으로 찾기" aria-label="이름으로 찾기"></div><div id="cmp"></div><div id="sl"></div>`;
  $('#sr').value=C.rare?1:0;$('#sk').value=ks.includes(C.k)?C.k:(C.k='');$('#sm').value=C.m;$('#sq').value=C.q;
  $('#sr').onchange=e=>{C.rare=e.target.value==='1';C.n=40;slist()};$('#sk').onchange=e=>{C.k=e.target.value;C.n=40;slist()};$('#sm').onchange=e=>{C.m=+e.target.value;C.n=40;slist()};$('#sq').oninput=e=>{C.q=e.target.value;C.n=40;slist()};
  slist();
}
function slist(){
  const L=C.t==='v'?MV:MW,m=L[C.m],q=C.q.trim().toLowerCase();
  let A=SJ.filter(j=>j.t===C.t&&(!C.rare||j.h)&&(!C.k||j.k===C.k)&&(!q||(nm(j)+' '+(j.a||'')).toLowerCase().includes(q)));
  A=A.map(j=>[j,...val(j,m)]).sort((a,b)=>(b[1]??-1)-(a[1]??-1)||nm(a[0]).localeCompare(nm(b[0])));
  const un=A.filter(a=>a[1]==null).length;
  $('#sl').innerHTML=`<p class="src">${nf(A.length)}개. ${un?`${m[0]} 수치를 모르는 ${nf(un)}개는 끝에 있어요.`:''}</p>`+A.slice(0,C.n).map(([j,v,b])=>`<div class="st"><div class="h"><b>${h(nm(j))}${j.h&&!C.rare?' <span class="tag hot">희귀</span>':''}</b><strong>${fmt(v,m)}${b?'*':''}</strong></div><small>${h([j.a,j.k,j.s&&j.s+' 세트'].filter(Boolean).join(' · '))}</small>
<div class="nums">${L.map((x,i)=>{const[a,z]=val(j,x);return i===C.m||a==null?'':`<span>${x[0]}<b>${fmt(a,x)}${z?'*':''}</b></span>`}).join('')}</div>
<div class="act" style="margin-top:4px">${j.p?`<button class="btn" data-k="${j.id}">지도에서 ${nf(j.p)}곳</button>`:'<span class="src" style="margin:0;align-self:center">위치 자료 없음</span>'}<button class="btn" data-v="${j.id}" aria-pressed="${C.pick.includes(j.id)}" aria-label="${h(nm(j))} 나란히 비교">${C.pick.includes(j.id)?'비교에서 빼기':'비교에 넣기'}</button></div></div>`).join('')+(A.length>C.n?`<button class="btn" data-more="1" style="margin-top:12px">더 보기</button>`:'')+(A.some(a=>L.some(x=>val(a[0],x)[1]))?'<p class="src">* 이 차 자체의 수치가 없어 기본 모델 수치를 적었어요.</p>':'');
  const pk=C.pick.map(k=>SK[k]).filter(j=>j.t===C.t);
  $('#cmp').innerHTML=pk.length<1?'':`<div class="cmp"><table><tr><td>비교</td>${pk.map(j=>`<th scope="col">${h(j.n)}</th>`).join('')}</tr>${L.map(x=>{const vs=pk.map(j=>val(j,x)),mx=Math.max(...vs.map(v=>v[0]??-1));return`<tr><td>${x[0]}</td>${vs.map(v=>`<td class="${pk.length>1&&x[0]!=='가격'&&x[0]!=='등록비'&&v[0]===mx&&mx>=0?'best':''}">${fmt(v[0],x)}${v[1]?'*':''}</td>`).join('')}</tr>`}).join('')}</table>${pk.length<2?'<p class="src">하나 더 넣으면 나란히 비교돼요. 세 개까지 돼요.</p>':''}</div>`;
}
$('#vstats').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.t){C.t=d.t;C.k='';C.m=0;C.q='';C.n=40;stats()}else if(d.more){C.n+=60;slist()}else if(d.k)onlyKey(d.k);
  else if(d.v){C.pick=C.pick.includes(d.v)?C.pick.filter(k=>k!==d.v):[...C.pick.filter(k=>SK[k].t===C.t),d.v].slice(-3);const y=$('#vstats').scrollTop;slist();$('#vstats').scrollTop=y}});
function onlyKey(k){S.only={t:SK[k].n,set:new Set(BYK[k].map(i=>P[i].i))};go('map');refilter();shown.length===1?open1(shown[0]):fit(shown)}
// ---------- 공략
const li=(a,t='ul')=>`<${t}${t==='ul'?' class="dot"':''}>${a.map(x=>`<li>${h(x)}</li>`).join('')}</${t}>`;
function guide(id){
  const v=$('#vguide');
  if(!id||!CAT[id]){v.innerHTML=`<h2>종류별 공략</h2><p class="lead">여는 때, 준비물, 순서, 보상을 한 장에 모았어요.</p>`+M.groups.map(([g,n])=>`<h3>${n}</h3>`+M.cats.filter(c=>c.group===g).map(c=>`<a class="cat" href="#guide-${c.id}"><i class="g" style="background:var(--${g});font-style:normal">${c.ch}</i><span><b>${h(c.name)}</b><small>${h(c.sum)}</small></span><span>${nf(c.n)}</span></a>`).join('')).join('');return}
  const c=CAT[id],G=M.gear,f=P.filter(p=>p.c===id&&F.has(p.i)).length;
  const rare=id==='vehicle'?`<h3>희귀 차량</h3><p>25개 세트의 특별 차량 ${G.v.rare}대를 희귀로 표시했어요. 이 중 ${G.v.rarePin}대의 위치가 있어요.</p><h3>위치를 못 찾은 희귀 차량</h3><p>${h(G.v.missing.join(', '))}</p>`:id==='weapon'?`<h3>특별 총기·무기</h3><p>이름이 따로 있는 변형 무기 ${G.w.rare}개를 특별로 표시했어요. 이 중 ${G.w.rarePin}개의 위치가 있어요.</p><h3>위치를 못 찾은 특별 총기</h3><p>${h(G.w.missing.join(', '))}</p><h3>놓칠 수 있는 무기</h3><ul class="dot">${SJ.filter(j=>j.l).map(j=>`<li><b>${h(j.n)}</b>: ${h(j.l)}</li>`).join('')}</ul>`:'';
  v.innerHTML=`<a class="lnk" href="#guide" style="display:inline-block;padding:8px 0;text-decoration:none">모든 종류</a><h2>${h(c.name)}</h2><p class="lead">${h(c.sum)}</p>
<div class="act" style="margin:0 0 12px"><button class="btn p" data-see="${id}">지도에서 ${nf(c.n)}곳 보기</button></div>
<dl class="facts">${[['필요한 수',c.need],['여는 때',c.unlock],['준비물',c.gear],['보상',c.reward],['내 진행',`${nf(f)} / ${nf(c.n)}`]].filter(x=>x[1]).map(x=>`<dt>${x[0]}</dt><dd>${h(x[1])}</dd>`).join('')}</dl>
${c.how?.length?`<h3>이렇게 하세요</h3>${li(c.how,'ol')}`:''}${c.note?`<p class="warn">${h(c.note)}</p>`:''}${rare}
${c.links?.length?`<h3>참고한 글</h3><ul class="dot">${c.links.filter(l=>/^https:\/\//.test(l[1])).map(l=>`<li><a href="${h(l[1])}" target="_blank" rel="noopener" style="color:var(--pri)">${h(l[0])}</a></li>`).join('')}</ul>`:''}`;v.scrollTop=0;
}
$('#vguide').addEventListener('click',e=>{const b=e.target.closest('[data-see]');if(!b)return;S.only=null;S.cats=new Set([b.dataset.see]);store.vt='rmuc';store.wt='ruc';save();go('map');refilter();filter();fit(shown)});
// ---------- 자세히
let back=null;
function detail(i){
  const p=P[i],c=CAT[p.c],j=p.k&&SK[p.k],f=F.has(p.i),T=p.c==='vehicle'?TV:TW,src={og:'Open GTA 6 Map, GTAVIMap(GTA6Help)',o:'Open GTA 6 Map',g:'GTAVIMap(GTA6Help)'}[p.q];
  S.sel=i;S.list=null;const s=$('#sheet');s.hidden=false;
  s.innerHTML=`<div class="hd"><div><h2>${h(p.t)}</h2>${p.a?`<div class="en">${h(p.a)}</div>`:''}${p.e?`<div class="en" lang="en">${h(p.e)}</div>`:''}</div><button class="x" data-x="1" aria-label="닫기">✕</button></div>
<div class="tags">${p.h==='r'?`<span class="tag hot">${p.c==='vehicle'?'희귀':'특별'}</span>`:p.h&&p.h!=='c'?`<span class="tag">${T[p.h]}</span>`:''}<span class="tag">${h(c.name)}</span><span class="tag">${h(p.p)}</span><span class="tag">${ST[p.s]}</span></div>
${p.l?`<p class="warn">놓칠 수 있어요. ${h(p.l)}.</p>`.replace('..','.'):''}
<p>${p.g?h(p.g):`이 자리만의 설명은 자료에 없어요. ${h(c.sum)}`}</p>
${!p.g&&c.how?.length?`<h3 style="font-size:17px;margin:12px 0 2px">${h(c.name)} 공략</h3>${li(c.how,'ol')}`:''}
<dl class="facts">${[...(p.w?[['얻는 법',p.w]]:[]),...(j?.lk?[['잠금',[...j.lk].map(k=>({K:'키 복제기 필요',L:'잠겨 있음',A:'경보',T:'위치 추적기'}[k])).join(', ')]]:[]),...(p.f||[]),...(p.o?[['위치',p.o]]:[])].map(x=>`<dt>${h(x[0])}</dt><dd>${h(x[1])}</dd>`).join('')}</dl>
${j?statBox(j):''}
<div class="act"><button class="btn${f?'':' p'}" data-f="1" aria-pressed="${f}">${f?'찾음':'찾았어요'}</button><button class="btn" data-n="1">가까운 다음 ${h(c.name)}</button><a class="btn" href="#guide-${c.id}">${h(c.name)} 공략</a>${back?'<button class="btn" data-b="1">목록으로</button>':''}</div>
<p class="src">출처: ${src}. ${p.q==='og'?`두 자료의 핀 거리는 ${Math.round(p.d)}m예요.`:'제보로 모은 위치라 틀릴 수 있어요.'}</p>`;
  s.scrollTop=0;const a=X(p),b=Y(p),lim=innerWidth<900?W.h*.32:W.h-60;if(V.s<4)V.s=6;if(a<40||a>W.w-40||b<130||b>lim||V.s===6){V.x=p.X;V.y=p.Y+(innerWidth<900?W.h*.27:0)/V.s;clamp()}move()}
function openList(a,t){
  S.sel=-1;S.list=a;const s=$('#sheet');s.hidden=false;const L=a.slice(0,120);
  s.innerHTML=`<div class="hd"><h2>${h(t)}</h2><button class="x" data-x="1" aria-label="닫기">✕</button></div>${a.length?L.map(rowOf).join(''):'<p style="margin-top:10px">이 화면에는 고른 종류가 없어요. 지도를 줄이거나 종류를 더 켜 보세요.</p>'}${a.length>120?`<p class="src">가까운 순서가 아니라 처음 120곳만 보여요. 지도를 확대하면 줄어들어요.</p>`:''}`;s.scrollTop=0;back=[a,t];redraw()}
const rowOf=i=>{const p=P[i],c=CAT[p.c];return`<button class="row" data-i="${i}"><i class="g" style="background:var(--${c.group});font-style:normal">${F.has(p.i)?'✓':c.ch}</i><span><b>${h(p.t)}</b><small>${h([p.a,c.name,p.p].filter(Boolean).join(' · '))}</small></span>${p.h==='r'?'<span class="tag hot">희귀</span>':''}</button>`};
$('#sheet').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.x)return close();if(d.i)return open1(+d.i);if(d.b){const[a,t]=back;go('map');return openList(a,t)}
  if(d.f){const i=S.sel;mark(i,!F.has(P[i].i));return detail(i)}
  if(d.n){const p=P[S.sel];let m=null;P.forEach((q,i)=>{if(q.c!==p.c||i===S.sel||F.has(q.i)||p.h==='r'&&q.h!=='r')return;const r=(q.X-p.X)**2+(q.Y-p.Y)**2;if(!m||r<m[0])m=[r,i]});if(m){V.s=Math.max(V.s,6);open1(m[1])}}});
function close(){back=null;S.sel=-1;S.list=null;$('#sheet').hidden=true;if(location.hash.startsWith('#p-'))go('map');redraw()}
addEventListener('keydown',e=>{if(e.key==='Escape'){if(!$('#res').hidden)hideRes();else close()}});
// ---------- 찾기
const q=$('#q');let qt=0;const hideRes=()=>{$('#res').hidden=true;$('#qx').hidden=!q.value};
function search(){
  const ts=q.value.trim().toLowerCase().split(/\s+/).filter(Boolean),r=$('#res');$('#qx').hidden=!q.value;if(!ts.length){r.hidden=true;return}
  const cs=M.cats.filter(c=>ts.every(t=>c.name.toLowerCase().includes(t))),hit=[];
  for(let i=0;i<P.length;i++){const p=P[i];let sc=0;for(const t of ts){const a=p.T.includes(t)?4:p.Z.includes(t)?2:p.G.includes(t)?1:0;if(!a){sc=-1;break}sc+=a}if(sc>0)hit.push([sc+(p.h==='r'?1:0),i])}
  hit.sort((a,b)=>b[0]-a[0]);S.hits=hit.map(x=>x[1]);
  r.innerHTML=cs.map(c=>`<a class="row" style="text-decoration:none;color:inherit" href="#guide-${c.id}"><i class="g" style="background:var(--${c.group});font-style:normal">${c.ch}</i><span><b>${h(c.name)} 공략</b><small>종류 전체 ${nf(c.n)}곳</small></span></a>`).join('')+(hit.length?`<button class="row" data-all="1" style="grid-template-columns:1fr"><span><b style="color:var(--pri)">찾은 ${nf(hit.length)}곳을 지도에서 보기</b></span></button>`:'')+S.hits.slice(0,50).map(rowOf).join('')||'<p style="padding:14px">맞는 곳이 없어요. 차량과 총기는 영어 이름으로도 찾아 보세요.</p>';r.hidden=false;r.scrollTop=0}
q.addEventListener('input',()=>{clearTimeout(qt);qt=setTimeout(search,120)});q.addEventListener('focus',()=>{if(q.value)search()});
q.addEventListener('keydown',e=>{if(e.key==='Enter'){search();q.blur()}});
$('#qx').onclick=()=>{q.value='';hideRes();q.focus()};
$('#res').addEventListener('click',e=>{const b=e.target.closest('.row');if(!b)return;hideRes();if(b.dataset.all){S.only={t:'"'+q.value.trim().slice(0,12)+'"',set:new Set(S.hits.map(i=>P[i].i))};close();refilter();fit(shown)}else if(b.dataset.i){const i=+b.dataset.i;if(!ok(P[i])){S.only=null;S.cats.add(P[i].c);if(P[i].c==='vehicle')store.vt='rmuc';if(P[i].c==='weapon')store.wt='ruc';save();refilter()}V.s=Math.max(V.s,8);open1(i)}});
// ---------- 진행과 자료
function mine(){
  const n={};let t=0;for(const k of F){const i=IDX[k];if(i!=null){n[P[i].c]=(n[P[i].c]||0)+1;t++}}
  const G=M.gear,s=M.src,rv=P.filter(p=>p.h==='r'&&F.has(p.i));const fk=c=>new Set(rv.filter(p=>p.c===c).map(p=>p.k)).size;
  $('#vmine').innerHTML=`<h2>내 진행</h2><p><span class="big">${nf(t)}</span> / ${nf(M.total)}곳 찾음</p><div class="prog"><u style="width:${t/M.total*100}%"></u></div><p class="src">${sync}.</p>
<dl class="facts"><dt>희귀 차량</dt><dd>${fk('vehicle')} / ${G.v.rare}대</dd><dt>특별 총기·무기</dt><dd>${fk('weapon')} / ${G.w.rare}개</dd></dl>
${M.cats.filter(c=>n[c.id]).map(c=>`<div style="margin:10px 0"><div style="display:flex;justify-content:space-between"><span>${h(c.name)}</span><b>${nf(n[c.id])} / ${nf(c.n)}</b></div><div class="prog"><u style="width:${n[c.id]/c.n*100}%"></u></div></div>`).join('')||'<p>핀을 열고 "찾았어요"를 누르면 종류별 진행이 여기 쌓여요.</p>'}
<h3>얼마나 믿을 수 있나요</h3><p>핀 ${nf(M.total)}곳은 두 공개 지도 자료를 맞춰 본 결과예요. 게임에서 직접 확인하지는 않았어요.</p>
<dl class="facts"><dt>두 자료가 겹침</dt><dd>${nf(M.status[2])}곳</dd><dt>한 자료에만 있음</dt><dd>${nf(M.status[1])}곳</dd><dt>위치가 불확실함</dt><dd>${nf(M.status[0])}곳</dd><dt>자리별 설명 없음</dt><dd>${nf(M.nog)}곳. 종류 공통 공략을 대신 보여요</dd></dl>
<h3>차량과 총기</h3><dl class="facts"><dt>희귀 차량</dt><dd>${G.v.rare}대 중 위치 ${G.v.rarePin}대, 성능 ${G.v.rareStat+G.v.rareBase}대(이 중 ${G.v.rareBase}대는 기본 모델 수치)</dd><dt>그 밖의 차량</dt><dd>기본 모델 ${G.v.modelStat}종의 성능</dd><dt>특별 총기·무기</dt><dd>${G.w.rare}개 중 위치 ${G.w.rarePin}개, 성능 ${G.w.rareStat}개</dd><dt>기본 총기</dt><dd>${G.w.models}종 중 성능 ${G.w.modelStat}종</dd></dl>
<h3>빠진 것</h3><ul class="dot"><li>무작위 이벤트는 공식 목록이 없어 이것이 전부라고 말할 수 없어요.</li><li>GTA 온라인은 아직 나오지 않아 스토리 모드만 다뤄요.</li><li>실측 최고 속도와 총의 연사 속도는 믿을 만한 숫자를 찾지 못했어요.</li><li>배, 비행기, 골프 카트의 성능은 대부분 비어 있어요.</li><li>다른 공략 사이트의 지도와 표는 재사용 허락이 없어 옮기지 않았어요. 그곳에만 있는 자리는 여기 없을 수 있어요.</li></ul>
<h3>자료 출처</h3><ul class="dot"><li>위치와 지형: Map data from <a href="https://github.com/fbritoferreira/gta6" target="_blank" rel="noopener" style="color:var(--pri)">Open GTA 6 Map (fbritoferreira)</a>, <a href="https://creativecommons.org/licenses/by/4.0/deed.ko" target="_blank" rel="noopener" style="color:var(--pri)">CC BY 4.0</a>. 이름과 설명을 한국어로 옮기고 다듬었어요.</li><li>위치: Location data: <a href="https://jeanropke.github.io/GTAVIMap/" target="_blank" rel="noopener" style="color:var(--pri)">GTAVIMap by jeanropke</a>. 게임 권리자의 권리를 지키는 한 다시 쓸 수 있다는 GTAVIMap의 조건을 따라요.</li><li>위치와 지역 이름: Map data: <a href="https://gta6help.com/map/data/" target="_blank" rel="noopener" style="color:var(--pri)">GTA6Help</a>, <a href="https://creativecommons.org/licenses/by/4.0/deed.ko" target="_blank" rel="noopener" style="color:var(--pri)">CC BY 4.0</a>. GTAVIMap 자료도 여기서 받아 위 지도와 맞춰 봤어요.</li><li>성능 수치: <a href="https://thegameswiki.com/gta6/wiki/unique-weapons" target="_blank" rel="noopener" style="color:var(--pri)">The Games Wiki</a>, <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/deed.ko" target="_blank" rel="noopener" style="color:var(--pri)">CC BY-NC-SA 4.0</a>. 이름을 한글로 옮기고 표로 다시 정리했어요. 성능 자료(stats.json)도 같은 조건으로만 다시 쓸 수 있고 돈벌이에는 못 써요.</li><li>일부 오토바이 속도: <a href="https://github.com/genus-garland/gta6-vehicles" target="_blank" rel="noopener" style="color:var(--pri)">gta6-vehicles</a>, MIT.</li><li>기본 총기 가격: <a href="https://allthings.how/gta-6-best-guns-stats" target="_blank" rel="noopener" style="color:var(--pri)">All Things How</a>가 적은 게임 속 상점 가격.</li><li>놓칠 수 있는 무기: <a href="https://www.powerpyx.com/gta-6-all-weapon-variants-locations/" target="_blank" rel="noopener" style="color:var(--pri)">PowerPyx</a>의 안내를 확인해 우리말로 정리.</li></ul>
<p class="src">Rockstar Games와 관계없는 팬 지도예요. 자료 기준일 2026년 12월 29일.</p>`;
}
// ---------- 화면 바꾸기
const open1=i=>go('p-'+P[i].i.replace(':','_'));
const go=x=>{if(location.hash==='#'+x)route();else location.hash=x};
function route(){
  let r=decodeURIComponent(location.hash.slice(1))||'map';let v=r.split('-')[0];
  if(v==='p'){const i=IDX[r.slice(2)];B.dataset.view='map';tabs('map');if(i!=null)detail(i);return}
  if(!['map','filter','guide','stats','mine'].includes(v))v='map';
  if(v==='map'&&S.sel>=0&&!S.list){S.sel=-1;$('#sheet').hidden=true;redraw()}
  B.dataset.view=v;tabs(v);hideRes();if(!P.length)return;
  if(v==='filter'||v==='map')filter();if(v==='guide')guide(r.slice(6));if(v==='stats')stats();if(v==='mine')mine();
}
const tabs=v=>document.querySelectorAll('nav a').forEach(a=>a.hash==='#'+v?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
addEventListener('hashchange',route);
new ResizeObserver(()=>{cache=null;size()}).observe(stage);
new MutationObserver(()=>{colors();redraw()}).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
matchMedia('(prefers-color-scheme:dark)').addEventListener?.('change',()=>{colors();redraw()});
document.fonts?.ready.then(()=>{SP.clear();redraw()});
colors();chips();tabs('map');
const start=async()=>{
  try{
    const[a,b,c]=await Promise.all([load('points.json'),load('base.json'),load('stats.json')]);
    P=a;SJ=c;c.forEach(j=>SK[j.id]=j);
    P.forEach((p,i)=>{p.X=(p.x+16384)/32;p.Y=(16384-p.y)/32;IDX[p.i]=IDX[p.i.replace(':','_')]=i;if(p.k){(BYK[p.k]??=[]).push(i);p.a??=''}if(p.h){const k=(p.c==='vehicle'?'v-':'w-')+p.h;PC[k]=(PC[k]||0)+1}
      p.T=(p.t+' '+(p.e||'')+' '+(p.a||'')).toLowerCase();p.Z=(p.p+' '+CAT[p.c].name+(p.h==='r'?' 희귀 특별 '+(SK[p.k]?.n||''):'')+' '+(p.f||[]).map(x=>x[1]).join(' ')).toLowerCase();p.G=(p.g||'').toLowerCase()});
    build(b);$('#load').remove();size();refilter();
    const xs=P.map(p=>p.X).sort((a,b)=>a-b),ys=P.map(p=>p.Y).sort((a,b)=>a-b),n=P.length,lo=n*.01|0;
    const w=xs[n-1-lo]-xs[lo],hh=ys[n-1-lo]-ys[lo];V.x=(xs[lo]+xs[n-1-lo])/2;V.y=(ys[lo]+ys[n-1-lo])/2-20;V.s=Math.min(W.w/(w*1.2),(W.h-150)/(hh*1.1));clamp();move();
    route();cloud();
  }catch(e){$('#lt').textContent='지도 자료를 불러오지 못했어요';$('#ln').innerHTML='<button class="btn p" id="rt">다시 불러오기</button>';$('#rt').onclick=()=>{for(const k in got)delete got[k];$('#lt').textContent='지도 자료를 불러오고 있어요';prog();start()};console.error(e)}
};start();
window.__app={V,W,S,store,F,get P(){return P},get shown(){return shown},get hits(){return hits},tap,search,preset,fit,zoom,go};
}
