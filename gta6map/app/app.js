{
const M=window.META,X=window.PICS,$=s=>document.querySelector(s);
const h=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nf=n=>Number(n).toLocaleString('ko-KR');
const CAT=Object.fromEntries(M.cats.map(c=>[c.id,c])),GN=Object.fromEntries(M.groups),PN=M.gear.pn;
const ST=['위치 불확실','한 자료에만 있음','두 자료가 겹침'];
const KEY='leonida-map-1';
$('#defs').innerHTML=Object.entries({...X.v,...X.w}).map(([k,s])=>`<symbol id="g-${k}" viewBox="0 0 120 60">${s}</symbol>`).join('')+Object.entries(X.i).map(([k,d])=>`<symbol id="i-${k}" viewBox="0 0 256 256"><path d="${d}"/></symbol>`).join('');
const ic=k=>`<svg class="ic" viewBox="0 0 256 256" aria-hidden="true"><use href="#i-${k}"/></svg>`;
const pic=(k,rare)=>`<svg class="pic${rare?' rare':''}" viewBox="0 0 120 60" aria-hidden="true"><use href="#g-${k}"/></svg>`;
const dot=(c,k)=>`<span class="g" style="background:var(--${c})">${ic(k)}</span>`;
let P=[],SJ=[],SK={},BYK={},IDX={},AREA=[],E=[],ZN=[];
// ---------- 저장 (첫 버전과 같은 자리)
let store={found:{},ops:{},recent:[],multi:[]};
try{Object.assign(store,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch{}
const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify(store))}catch{}};
const F=new Set(Object.keys(store.found));
let sync='이 기기에만 저장돼요',db=null,uid='',busy=false,again=false,tm=0;
function mark(i,on){const p=P[i];on?F.add(p.i):F.delete(p.i);store.found=Object.fromEntries([...F].map(k=>[k,1]));(store.ops[p.c]??={})[p.i]=on?1:0;keep();clearTimeout(tm);tm=setTimeout(push,900);redraw()}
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
  busy=false;if(VIEW==='mine')mine();if(again){again=false;push()}
}
async function cloud(){
  try{
    const c=window.claude;if(!c?.use)return;
    const [d,u]=await Promise.all([c.use('db'),c.use('user')]);if(!d||!u)return;
    const id=await u.id();if(!id)return;
    const q=await d.collection('data/users/'+id).get();
    if(q.metadata?.fromCache)return;
    db=d;uid=id;const cl=new Set();q.docs.forEach(x=>(x.data()?.ids||[]).forEach(k=>cl.add(k)));
    for(const k of F)if(!cl.has(k)&&IDX[k]!=null){const p=P[IDX[k]];if(store.ops[p.c]?.[k]!==0&&!store.seen)(store.ops[p.c]??={})[k]=1}
    F.clear();cl.forEach(k=>F.add(k));for(const g of Object.values(store.ops))for(const k in g)g[k]?F.add(k):F.delete(k);
    store.seen=1;store.found=Object.fromEntries([...F].map(k=>[k,1]));keep();
    sync='내 계정에 저장돼 다른 기기에서도 이어져요';if(Object.keys(store.ops).length)push();redraw();if(VIEW==='mine')mine();
  }catch{}
}
// ---------- 자료 읽기
const got={},LB={'points.json':1966913,'base.json':935446,'stats.json':119532,'areas.json':153914};
async function load(f){
  const r=await fetch(f);if(!r.ok)throw Error(f);
  if(!r.body?.getReader)return r.json();
  const rd=r.body.getReader(),ch=[];for(;;){const{done,value}=await rd.read();if(done)break;ch.push(value);got[f]=(got[f]||0)+value.length;prog()}
  return JSON.parse(await new Blob(ch).text());
}
function prog(){const a=Object.values(got).reduce((x,y)=>x+y,0),t=Object.values(LB).reduce((x,y)=>x+y,0);$('#lb').style.width=Math.min(100,a/t*100)+'%';$('#ln').textContent=nf(Math.round(a/1024))+' KB 받음'}
// ---------- 이름
const nameOf=p=>{const j=p.h==='r'&&SK[p.k];return j?[j.a||j.n,(j.b?j.b+' ':'')+j.n]:p.a?[p.a,p.t]:[p.t,p.e||'']};
const modelName=j=>[j.a||j.n,(j.b&&!j.n.startsWith(j.b)?j.b+' ':'')+j.n];
const kindOf=p=>p.g0?PN[p.g0]:'';
const face=p=>p.g0?pic(p.g0,p.h==='r'):dot(CAT[p.c].group,p.c);
// ---------- 지도
const cv=$('#map'),cx=cv.getContext('2d'),stage=$('#stage'),panel=$('#panel');
const V={x:512,y:512,s:1},W={w:0,h:0,d:1};let minS=.2;const maxS=36;
const col={};function colors(){const cs=getComputedStyle(document.documentElement),e=document.createElement('i');stage.append(e);
  for(const k of['sea','shallow','land','sand','urban','park','road','hwy','edge','rail','ink','card','hot','onhot','bg','event','money','loot','collect','gear','play','wild','zone']){e.style.color=`var(--${k})`;col[k]=getComputedStyle(e).color}e.remove();SP.clear();cache=null}
const LAY={},TILE=1280;let cache=null;const SP=new Map(),IP={};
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
  fill('shallow',col.shallow);fill('land',col.land);fill('sand',col.sand);fill('park',col.park);fill('urban',col.urban);line('land',col.edge,Math.min(2,.8+V.s*.1));
  const s=V.s,wd=a=>Math.max(.5,Math.min(a*s,a*18));
  if(s>5)line('minor',col.road,wd(.16));if(s>2.2)line('street',col.road,wd(.24));if(s>1.5)line('rail',col.rail,s>4?1.2:.6);
  if(s>1)line('main',col.road,Math.max(.8,wd(.36)));line('highway',col.hwy,Math.max(1.3,wd(.5)));
  cache={c,x:V.x,y:V.y,s:V.s,w,h:hh};
}
// ---------- 구역 경계: 이름 붙은 위치로 어림한 것(src/areas.py). 마우스는 올리면, 손은 빈 곳을 누르면 보인다
let HOV=null,TAP=null,mouse=null;const tag=$('#tag'),tip=$('#tip');
function zones(d){ZN=Object.entries(d).map(([n,o])=>{const p=new Path2D;let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const r of o.r){for(let i=0;i<r.length;i+=2){const x=r[i],y=r[i+1];i?p.lineTo(x,y):p.moveTo(x,y);if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}p.closePath()}
  return{n,p,r:o.r,u:!!o.u,b:[x0,y0,x1,y1],a:AREA.find(a=>a.n===n)}})}
function zoneAt(a,b){const x=(V.x+(a-W.w/2)/V.s)*8,y=(V.y+(b-W.h/2)/V.s)*8;
  for(const z of ZN){if(x<z.b[0]||y<z.b[1]||x>z.b[2]||y>z.b[3])continue;let c=false;for(const r of z.r)for(let i=0,j=r.length-2;i<r.length;j=i,i+=2)if((r[i+1]>y)!==(r[j+1]>y)&&x<(r[j]-r[i])*(y-r[i+1])/(r[j+1]-r[i+1])+r[i])c=!c;if(c)return z}
  return null}
const hitAt=(a,b)=>hits.find(t=>t[4]?Math.abs(t[0]-a)<t[4]&&Math.abs(t[1]-b)<18:Math.hypot(t[0]-a,t[1]-b)<t[2]+2);
function hover(){
  let z=null,on=null;if(mouse&&!pt.size&&VIEW==='map'){on=hitAt(...mouse);z=on?.[3].area?ZN.find(o=>o.n===on[3].area.n)||null:zoneAt(...mouse)}
  cv.style.cursor=pt.size?'grabbing':on?'pointer':'grab';
  if(z!==HOV){HOV=z;redraw()}
  showTag()}
function showTag(){
  const c=z=>z.a?nf(z.a.c)+'곳':'',f=HOV&&HOV!==TAP?HOV:null;
  tag.hidden=!TAP;if(TAP&&tag.dataset.n!==TAP.n){tag.dataset.n=TAP.n;tag.innerHTML=`<span><b>${h(TAP.n)}</b><small>${TAP.u?'많이 어림한 경계':'어림한 경계'}</small></span>${TAP.a?`<a class="btn p" href="#a-${TAP.a.i}">${c(TAP)} 보기</a>`:''}<button class="rb" id="tagx" aria-label="구역 표시 닫기">${ic('uix')}</button>`}
  tip.hidden=!f;if(!f||!mouse)return;if(tip.dataset.n!==f.n){tip.dataset.n=f.n;tip.innerHTML=`<b>${h(f.n)}</b><small>${f.a?c(f)+' · ':''}어림한 경계</small>`}
  const w=tip.offsetWidth||170,t=tip.offsetHeight||50,[x,y]=mouse;tip.style.left=Math.max(6,Math.min(W.w-w-6,x+16))+'px';tip.style.top=(y+22+t>W.h?y-t-12:y+22)+'px'}
function pickZone(z,b){TAP=z&&z!==TAP?z:null;tag.style.top=b<96?visH()-72+'px':'';if(!store.zh&&TAP){store.zh=1;keep()}$('#hint').hidden=true;showTag();redraw()}
tag.addEventListener('click',e=>{if(e.target.closest('#tagx'))pickZone(null);else if(e.target.closest('a'))TAP=null});
function paintZone(g,z,soft){
  const k=V.s/8;g.save();g.setTransform(k*W.d,0,0,k*W.d,(W.w/2-V.x*V.s)*W.d,(W.h/2-V.y*V.s)*W.d);g.lineJoin='round';
  g.globalAlpha=soft?.1:.2;g.fillStyle=col.zone;g.fill(z.p,'evenodd');g.globalAlpha=1;
  const w=Math.min(1,.55+V.s*.12);g.lineWidth=5.5*w/k;g.strokeStyle=col.card;g.stroke(z.p);if(z.u)g.setLineDash([9/k,7/k]);g.lineWidth=3*w/k;g.strokeStyle=col.zone;g.stroke(z.p);g.restore()}
let shown=[],CL=null,CLz=null,hits=[],raf=0,idle=0,moving=false;
const X0=p=>(p.X-V.x)*V.s+W.w/2,Y0=p=>(p.Y-V.y)*V.s+W.h/2;
const homeMap=()=>!Q&&V.s<2.6;
function cluster(){
  const z=Math.floor(Math.log2(V.s)*2)/2;if(CL&&CLz===z)return;CLz=z;
  const cell=66/2**z,m=new Map();
  for(const i of shown){const p=P[i],k=Math.floor(p.X/cell)*4096+Math.floor(p.Y/cell);let c=m.get(k);if(!c)m.set(k,c={n:0,x:0,y:0,a:[],g:{}});c.n++;c.x+=p.X;c.y+=p.Y;c.a.push(i);c.g[CAT[p.c].group]=1}
  const ord=[...m].sort((a,b)=>b[1].n-a[1].n),lim=46/2**z;
  for(const[k,c]of ord){if(c.dead)continue;for(const dk of[-4097,-4096,-4095,-1,1,4095,4096,4097]){const o=m.get(k+dk);if(!o||o===c||o.dead||o.n>c.n)continue;
    if(Math.hypot(o.x/o.n-c.x/c.n,o.y/o.n-c.y/c.n)<lim){c.n+=o.n;c.x+=o.x;c.y+=o.y;c.a.push(...o.a);Object.assign(c.g,o.g);o.dead=1}}}
  CL=[...m.values()].filter(c=>!c.dead);for(const c of CL){c.X=c.x/c.n;c.Y=c.y/c.n;const g=Object.keys(c.g);c.col=g.length===1?g[0]:'ink'}
}
const FONT='"IBM Plex Sans KR","Noto Sans KR",Pretendard,sans-serif';
function icon(g,k,x,y,s,c){const p=IP[k]??=new Path2D(X.i[k]);g.save();g.translate(x-s/2,y-s/2);g.scale(s/256,s/256);g.fillStyle=c;g.fill(p);g.restore()}
function sprite(cat,rare,found,un){
  const k=cat+rare+found+un;let c=SP.get(k);if(c)return c;
  const r=17,q=52;c=document.createElement('canvas');c.width=c.height=q*W.d;const g=c.getContext('2d');g.scale(W.d,W.d);g.translate(q/2,q/2);
  g.shadowColor='#0009';g.shadowBlur=4;g.shadowOffsetY=1;g.beginPath();g.arc(0,0,r+3,0,7);g.fillStyle='#fff';g.fill();g.shadowColor='transparent';
  g.beginPath();g.arc(0,0,r,0,7);g.fillStyle=found?'#5d6b70':col[CAT[cat].group];g.fill();
  if(un){g.setLineDash([3.5,3.5]);g.lineWidth=2.5;g.strokeStyle='#fff';g.beginPath();g.arc(0,0,r-1,0,7);g.stroke();g.setLineDash([])}
  icon(g,found?'uicheck':cat,0,0,un?19:22,'#fff');
  if(rare&&!found){g.beginPath();g.arc(14,-14,9,0,7);g.fillStyle='#fff';g.fill();icon(g,'uistar',14,-14.4,15,'#c4203f')}
  SP.set(k,c);return c;
}
const text=(g,t,x,y,f,c,b)=>{g.font=f;g.lineJoin='round';if(b){g.lineWidth=5;g.strokeStyle=b;g.strokeText(t,x,y)}g.fillStyle=c;g.fillText(t,x,y)};
const cut=(s,n)=>s.length>n?s.slice(0,n-1)+'…':s;
function draw(){
  raf=0;if(!P.length||!W.w)return;
  const r=cache&&V.s/cache.s,off=cache&&Math.max(Math.abs(V.x-cache.x)*V.s/W.w,Math.abs(V.y-cache.y)*V.s/W.h);
  if(!cache||cache.w!==Math.ceil(W.w*1.44)||cache.h!==Math.ceil(W.h*1.44)||(!moving&&(r!==1||off>.2))||r>2.2||r<.45||off>.6)paintBase();
  const g=cx;g.setTransform(W.d,0,0,W.d,0,0);g.globalAlpha=1;g.fillStyle=col.sea;g.fillRect(0,0,W.w,W.h);
  const q=V.s/cache.s;g.drawImage(cache.c,W.w/2+(cache.x-V.x)*V.s-cache.w*q/2,W.h/2+(cache.y-V.y)*V.s-cache.h*q/2,cache.w*q,cache.h*q);
  const qz=Q?.area&&ZN.find(z=>z.n===Q.area);if(qz&&qz!==HOV&&qz!==TAP)paintZone(g,qz,1);if(TAP&&TAP!==HOV)paintZone(g,TAP);if(HOV)paintZone(g,HOV);
  g.textAlign='center';g.textBaseline='middle';hits=[];const sel=SEL>=0?P[SEL]:null;
  if(homeMap()){ // 지역 단추
    const box=[];for(const a of AREA){const x=X0(a),y=Y0(a);if(x<0||y<0||x>W.w||y>W.h)continue;const w=a.n.length*15+22,b=[x-w/2,y-17,x+w/2,y+17];
      if(b[0]<4||b[2]>W.w-4||box.some(o=>b[0]<o[2]+5&&b[2]>o[0]-5&&b[1]<o[3]+5&&b[3]>o[1]-5))continue;box.push(b);
      g.shadowColor='#0006';g.shadowBlur=4;g.shadowOffsetY=1;g.beginPath();g.roundRect(b[0],b[1],w,34,17);g.fillStyle=col.card;g.fill();g.shadowColor='transparent';text(g,a.n,x,y+1,`700 15px ${FONT}`,col.ink);hits.push([x,y,17,{area:a},w/2])}
    return}
  cluster();const vis=CL.filter(c=>{c.a0=X0(c);c.b0=Y0(c);return c.a0>-30&&c.b0>-30&&c.a0<W.w+30&&c.b0<W.h+30});
  const one=vis.filter(c=>c.n===1),nm=Q&&!sel&&one.length<=16&&V.s>1.2;
  for(const[n,mx,my,,lv]of M.labels){if(lv===1&&V.s<1.8||lv===2&&V.s<4.5)continue;const a=((mx+16384)/32-V.x)*V.s+W.w/2,b=((16384-my)/32-V.y)*V.s+W.h/2;if(a<-60||b<-20||a>W.w+60||b>W.h+20)continue;const w=n.length*(lv?7:8)+4;if(vis.some(o=>{const r=o.n>1?28:22;return Math.abs(o.a0-a)<w+r&&Math.abs(o.b0-b)<r+9}))continue;g.globalAlpha=sel?.5:.85;text(g,n,a,b,`${lv?500:700} ${lv?14:16}px ${FONT}`,col.ink,col.land);g.globalAlpha=1}
  g.globalAlpha=sel?.28:1;
  for(const c of vis){const a=c.a0,b=c.b0;
    if(c.n===1){const p=P[c.a[0]],s=sprite(p.c,p.h==='r'?1:0,F.has(p.i)?1:0,p.s===0?1:0);g.drawImage(s,a-26,b-26,52,52);hits.push([a,b,20,c])}
    else{const R=Math.min(26,15+Math.log2(c.n)*1.3);g.shadowColor='#0007';g.shadowBlur=4;g.beginPath();g.arc(a,b,R+3,0,7);g.fillStyle='#fff';g.fill();g.shadowColor='transparent';g.beginPath();g.arc(a,b,R,0,7);g.fillStyle=c.col==='ink'?'#0b2730':col[c.col];g.fill();text(g,c.n>999?nf(c.n):String(c.n),a,b+1,`700 ${c.n>99?15:16}px ${FONT}`,'#fff');hits.push([a,b,R+3,c])}}
  if(nm){const done=[];for(const c of one){const t=cut(nameOf(P[c.a[0]])[0],12),w=t.length*7.4,y=c.b0+30,b=[c.a0-w,y-10,c.a0+w,y+10];if(done.some(o=>b[0]<o[2]&&b[2]>o[0]&&b[1]<o[3]&&b[3]>o[1])||vis.some(o=>o!==c&&Math.abs(o.a0-c.a0)<w+14&&Math.abs(o.b0-y)<24))continue;done.push(b);text(g,t,c.a0,y,`700 14px ${FONT}`,col.ink,col.card)}}
  g.globalAlpha=1;
  if(NEAR()&&!sel&&V.s>=1.8){const a=W.w/2,b=visH()/2;g.lineWidth=5;g.strokeStyle='#fff';const c=()=>{g.beginPath();g.arc(a,b,9,0,7);g.moveTo(a-18,b);g.lineTo(a-5,b);g.moveTo(a+5,b);g.lineTo(a+18,b);g.moveTo(a,b-18);g.lineTo(a,b-5);g.moveTo(a,b+5);g.lineTo(a,b+18);g.stroke()};c();g.lineWidth=2.5;g.strokeStyle='#c4203f';c()}
  if(sel){const a=X0(sel),b=Y0(sel);g.shadowColor='#0009';g.shadowBlur=8;g.shadowOffsetY=2;g.beginPath();g.moveTo(a,b);g.bezierCurveTo(a-10,b-16,a-29,b-24,a-29,b-46);g.arc(a,b-46,29,Math.PI,0);g.bezierCurveTo(a+29,b-24,a+10,b-16,a,b);g.fillStyle='#fff';g.fill();g.shadowColor='transparent';
    g.beginPath();g.arc(a,b-46,24,0,7);g.fillStyle='#c4203f';g.fill();icon(g,sel.c,a,b-46,32,'#fff');g.beginPath();g.arc(a,b,5,0,7);g.fillStyle='#c4203f';g.fill();g.lineWidth=2.5;g.strokeStyle='#fff';g.stroke();
    text(g,cut(nameOf(sel)[0],18),Math.max(90,Math.min(W.w-90,a)),b+20,`700 17px ${FONT}`,col.ink,col.card)}
}
const redraw=()=>{raf||=requestAnimationFrame(draw)};
const wide=()=>innerWidth>=900;
const visH=()=>wide()||panel.hidden?W.h:Math.max(120,W.h-Math.min(panel.getBoundingClientRect().height,W.h*.7));
function move(){moving=true;clearTimeout(idle);idle=setTimeout(()=>{moving=false;redraw();if(NEAR()&&SEL<0&&!hold)listRows()},160);redraw()}
function clamp(){V.s=Math.max(minS,Math.min(maxS,V.s));V.x=Math.max(60,Math.min(964,V.x));V.y=Math.max(-200,Math.min(1300,V.y))}
function zoom(f,a=W.w/2,b=visH()/2){const mx=V.x+(a-W.w/2)/V.s,my=V.y+(b-W.h/2)/V.s;V.s*=f;clamp();V.x=mx-(a-W.w/2)/V.s;V.y=my-(b-W.h/2)/V.s;clamp();move()}
const centre=()=>({X:V.x,Y:V.y+(visH()/2-W.h/2)/V.s});
function aim(X,Y,dy=0){V.x=X;V.y=Y-(visH()/2+dy-W.h/2)/V.s;clamp();move()}
function fit(list){
  if(!list.length)return;const xs=list.map(i=>P[i].X).sort((x,y)=>x-y),ys=list.map(i=>P[i].Y).sort((x,y)=>x-y),k=list.length>60?list.length*.02|0:0,a=xs[k],c=xs[xs.length-1-k],b=ys[k],d=ys[ys.length-1-k];
  const vh=visH();V.s=Math.min((W.w-80)/Math.max(c-a,2),(vh-76)/Math.max(d-b,2),14);clamp();aim((a+c)/2,(b+d)/2)}
function home0(){const v=visH();V.s=Math.min(W.w/HB.w,v/HB.h)*.98;clamp();aim(HB.x,HB.y)}
let HB={x:512,y:512,w:600,h:800};
function size(){const r=stage.getBoundingClientRect();if(!r.width)return;W.w=r.width;W.h=r.height;W.d=Math.min(2,window.devicePixelRatio||1);cv.width=W.w*W.d;cv.height=W.h*W.d;minS=Math.min(W.w/1000,W.h/1000)*.5;SP.clear();redraw()}
const pt=new Map();let pin=null,drag=0,lastTap=0,hold=false;
cv.addEventListener('pointerdown',e=>{mouse=e.pointerType==='mouse'?[e.offsetX,e.offsetY]:null;if(!mouse&&HOV){HOV=null;showTag();redraw()}cv.setPointerCapture?.(e.pointerId);pt.set(e.pointerId,[e.offsetX,e.offsetY]);drag=pt.size>1?99:0;if(pt.size===2){const[a,b]=[...pt.values()];pin=Math.hypot(a[0]-b[0],a[1]-b[1])}});
cv.addEventListener('pointermove',e=>{const o=pt.get(e.pointerId);if(e.pointerType==='mouse'){mouse=[e.offsetX,e.offsetY];if(!o||drag>8)hover()}if(!o)return;const n=[e.offsetX,e.offsetY];
  if(pt.size===1){drag+=Math.abs(n[0]-o[0])+Math.abs(n[1]-o[1]);if(drag>8){V.x-=(n[0]-o[0])/V.s;V.y-=(n[1]-o[1])/V.s;clamp();move()}pt.set(e.pointerId,n)}
  else{const A=[...pt.values()],m0=[(A[0][0]+A[1][0])/2,(A[0][1]+A[1][1])/2];pt.set(e.pointerId,n);const C=[...pt.values()],m1=[(C[0][0]+C[1][0])/2,(C[0][1]+C[1][1])/2],d=Math.hypot(C[0][0]-C[1][0],C[0][1]-C[1][1]);V.x-=(m1[0]-m0[0])/V.s;V.y-=(m1[1]-m0[1])/V.s;if(pin>0&&d>0)zoom(d/pin,m1[0],m1[1]);pin=d}});
const up=e=>{if(!pt.has(e.pointerId))return;pt.delete(e.pointerId);if(e.type==='pointerup'&&drag<=8&&!pt.size)tap(e.offsetX,e.offsetY);if(mouse)hover()};
cv.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'){mouse=null;hover()}});
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
cv.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*(e.deltaMode?.05:.0022)),e.offsetX,e.offsetY);if(mouse)hover()},{passive:false});
cv.addEventListener('keydown',e=>{const k=e.key,d=80/V.s;if(k==='ArrowLeft')V.x-=d;else if(k==='ArrowRight')V.x+=d;else if(k==='ArrowUp')V.y-=d;else if(k==='ArrowDown')V.y+=d;else if(k==='+'||k==='=')return zoom(1.5);else if(k==='-')return zoom(1/1.5);else return;e.preventDefault();clamp();move()});
$('#zi').onclick=()=>zoom(2);$('#zo').onclick=()=>zoom(.5);
function tap(a,b){
  let m=null;for(const t of hits){const d=t[4]?(Math.abs(t[0]-a)<t[4]+4&&Math.abs(t[1]-b)<24?0:99):Math.hypot(t[0]-a,t[1]-b);if(d<t[2]+10&&(!m||d<m[0]))m=[d,t[3]]}
  if(!m){const n=Date.now();if(n-lastTap<320){zoom(2,a,b);lastTap=0}else{pickZone(zoneAt(a,b),b);lastTap=n}return}
  const c=m[1];if(c.area)return go('a-'+c.area.i);
  if(c.n===1)return go('p-'+pid(c.a[0]));
  const xs=c.a.map(i=>P[i].X),ys=c.a.map(i=>P[i].Y),sp=Math.max(Math.max(...xs)-Math.min(...xs),Math.max(...ys)-Math.min(...ys));
  if(V.s>=maxS*.95||sp<.35){SPOT=c.a;return go('s-'+c.a[0])}
  fit(c.a);
}
// ---------- 고른 것
let Q=null,SEL=-1,VIEW='map',SPOT=[];const FL={area:'',kind:'',sort:'near',unf:false,n:40};
const pid=i=>P[i].i.replace(':','_');
const ids=f=>{const a=[];for(let i=0;i<P.length;i++)if(f(P[i],i))a.push(i);return a};
const SPEC={
 rarecar:['희귀 차량',p=>p.c==='vehicle'&&p.h==='r','vehicle'],raregun:['특별 총기·무기',p=>p.c==='weapon'&&p.h==='r','weapon'],
 near:['돈 되는 파밍',p=>CAT[p.c].group==='loot'||['safe','towatm','kittylab'].includes(p.c),''],money:['금고·강도',p=>CAT[p.c].group==='money',''],
 found:['찾은 곳',p=>F.has(p.i),''],multi:['고른 종류',p=>store.multi.includes(p.c),''],all:['모든 자리',()=>true,'']};
function makeQ(r){
  const[t,...z]=r.split('-'),k=z.join('-');
  if(t==='q'&&SPEC[k])return{id:r,t:SPEC[k][0],a:ids(SPEC[k][1]),cat:SPEC[k][2]};
  if(t==='c'&&CAT[k])return{id:r,t:CAT[k].name,a:ids(p=>p.c===k),cat:k};
  if(t==='v'||t==='w')return PN[k]&&{id:r,t:PN[k],a:ids(p=>p.g0===k),cat:t==='v'?'vehicle':'weapon'};
  if(t==='k'&&SK[k])return{id:r,t:modelName(SK[k])[0],a:BYK[k]||[],cat:SK[k].t==='v'?'vehicle':'weapon',k};
  if(t==='a'&&AREA[+k])return{id:r,t:AREA[+k].n,a:ids(p=>p.p===AREA[+k].n),cat:'',area:AREA[+k].n};
  if(t==='t'&&P[+k]){const o=P[+k];return{id:r,t:o.t,a:ids(p=>p.c===o.c&&p.t===o.t),cat:o.c}}
  if(t==='s')return SPOT.length&&{id:r,t:'여기에 모인 곳',a:SPOT,cat:''};
}
const gear=()=>Q?.cat==='vehicle'||Q?.cat==='weapon';
const NEAR=()=>Q&&!panel.hidden&&FL.sort==='near'&&VIEW==='map';
const kindKey=p=>gear()?kindOf(p):CAT[p.c].name;
function refilter(){shown=!Q?ids(()=>true):Q.a.filter(i=>{const p=P[i];return(!FL.area||p.p===FL.area)&&(!FL.kind||kindKey(p)===FL.kind)&&(!FL.unf||!F.has(p.i))});CL=null;redraw()}
const setH=x=>{panel.dataset.h=x};
const dist=(p,c)=>Math.hypot(p.X-c.X,p.Y-c.Y)*32;
const km=m=>m<950?Math.round(m/50)*50+'m':(m/1000).toFixed(1)+'km';
function homePanel(){
  const T=[['q-rarecar','희귀 차량',pic('super',1)],['q-raregun','특별 총기',pic('rifle',1)],['q-near','돈 되는 파밍',dot('loot','package')],['c-event','이벤트',dot('event','event')],['q-money','금고·강도',dot('money','safe')],['c-meteorite','운석',dot('loot','meteorite')],['c-easteregg','이스터에그',dot('collect','easteregg')],['kinds','모든 종류',`<span class="g" style="background:var(--ink);color:var(--bg)">${ic('uikinds')}</span>`]];
  panel.hidden=false;setH('home');panel.innerHTML=`<div class="pb home"><h2>무엇을 찾고 있나요?</h2><div class="tiles">${T.map(t=>`<a class="tile" href="#${t[0]}"><span class="b">${t[2]}</span>${t[1]}</a>`).join('')}</div><div class="wide">${M.groups.map(([g,n])=>`<h3>${n}</h3><div class="kg">${M.cats.filter(c=>c.group===g).map(kbtn).join('')}</div>`).join('')}</div></div>`;
}
const SO={near:'가까운 순',name:'이름 순',perf:'성능 순'};
function listPanel(){
  panel.hidden=false;setH(panel.dataset.h==='full'?'full':'half');
  const kinds=[...new Set(Q.a.map(i=>kindKey(P[i])))].filter(Boolean).sort(),areas=[...new Set(Q.a.map(i=>P[i].p))].sort((a,b)=>a.localeCompare(b,'ko'));
  const g=Q.cat&&Q.id[0]!=='t'?`<a class="btn" style="min-height:44px;padding:0 12px;flex:none" href="#guide-${Q.cat}">공략</a>`:'';
  panel.innerHTML=`<button class="grip" data-grip="1" aria-label="목록 크게 보기"></button><div class="ph"><button class="rb" data-back="1" aria-label="뒤로">${ic('uiback')}</button><h2 id="pt"></h2>${g}</div>
<div class="ctl">${Q.a.length>1?`<select id="fs" aria-label="정렬">${Object.entries(SO).filter(x=>x[0]!=='perf'||gear()).map(([k,n])=>`<option value="${k}">${n}</option>`).join('')}</select>`:''}${kinds.length>1?`<select id="fk" aria-label="종류" class="${FL.kind?'on':''}"><option value="">${gear()?(Q.cat==='vehicle'?'차종 전체':'무기 전체'):'종류 전체'}</option>${kinds.map(k=>`<option>${h(k)}</option>`).join('')}</select>`:''}${areas.length>1?`<select id="fa" aria-label="지역" class="${FL.area?'on':''}"><option value="">지역 전체</option>${areas.map(k=>`<option>${h(k)}</option>`).join('')}</select>`:''}${Q.a.length>1&&Q.id!=='q-found'?`<button id="fu" aria-pressed="${FL.unf}">안 찾은 것만</button>`:''}</div><div class="pb" id="rows"></div>`;
  const on=(id,k)=>{const e=$(id);if(!e)return;e.value=FL[k];e.onchange=()=>{FL[k]=e.value;FL.n=40;e.classList.toggle('on',k!=='sort'&&!!e.value);refilter();listRows();if(k!=='sort')fit(shown)}};
  on('#fs','sort');on('#fk','kind');on('#fa','area');const u=$('#fu');if(u)u.onclick=()=>{FL.unf=!FL.unf;u.setAttribute('aria-pressed',FL.unf);refilter();listRows()};
  listRows();
}
const perf=p=>{const j=SK[p.k];if(!j)return-1;return val(j,(j.t==='v'?MV:MW)[0])[0]??-1};
function listRows(){
  const r=$('#rows');if(!r||!Q)return;const c=centre(),o=shown.map(i=>[i,dist(P[i],c)]);
  if(FL.sort==='near')o.sort((a,b)=>a[1]-b[1]);else if(FL.sort==='name')o.sort((a,b)=>nameOf(P[a[0]])[0].localeCompare(nameOf(P[b[0]])[0],'ko'));else o.sort((a,b)=>perf(P[b[0]])-perf(P[a[0]]));
  $('#pt').innerHTML=`${h(Q.t)} <small>${nf(shown.length)}곳</small>`;
  r.innerHTML=(FL.sort==='near'&&shown.length>1?`<p class="tip">${V.s<1.8?'지도를 확대하면 그곳에서 가까운 순서로 바뀌어요.':'지도의 빨간 십자에서 가까운 순서예요.'}</p>`:'')+(o.length?o.slice(0,FL.n).map(([i,d])=>row(i,FL.sort==='perf'?(perf(P[i])<0?'모름':nf(perf(P[i]))):km(d))).join(''):`<p>조건에 맞는 곳이 없어요. 위의 고르기를 전체로 바꿔 보세요.</p>`)+(o.length>FL.n?`<button class="btn" data-more="1" style="width:100%;margin-top:10px">더 보기 (${nf(o.length-FL.n)}곳 남음)</button>`:'');
}
const row=(i,e)=>{const p=P[i],n=nameOf(p),g=kindOf(p),c=Q&&Q.cat===p.c?'':g||CAT[p.c].name;return`<button class="row${p.g0?'':' i'}" data-i="${i}">${face(p)}<span><b>${h(n[0])}</b><small${p.g0&&n[1]?' lang="en"':''}>${h(p.g0&&n[1]?n[1]:p.g?cut(p.g,34):c||n[1]||'')}</small></span><span>${F.has(p.i)?`<span class="ok">${ic('uicheck')}찾음</span>`:`<b class="km">${h(e||'')}</b>`}<small>${h(Q?.area?c:p.p)}</small></span></button>`};
panel.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.back)return back();if(d.i)return go('p-'+pid(+d.i));if(d.more){FL.n+=60;return listRows()}
  if(d.f){const i=SEL;mark(i,!F.has(P[i].i));return foot()}
  if(d.n)return next()});
let gy=null;
panel.addEventListener('pointerdown',e=>{if(!e.target.closest('[data-grip]'))return;gy=[e.clientY,panel.getBoundingClientRect().height,0];e.target.setPointerCapture?.(e.pointerId)});
panel.addEventListener('pointermove',e=>{if(!gy)return;const d=gy[0]-e.clientY;gy[2]=Math.max(gy[2],Math.abs(d));if(gy[2]>5)panel.style.height=Math.max(84,gy[1]+d)+'px'});
const drop=e=>{if(!gy)return;const d=gy[0]-e.clientY,c=panel.dataset.h,o=['peek','half','full'];let k=o.indexOf(c);if(k<0)k=1;k=gy[2]<=5?(c==='full'?1:2):Math.max(0,Math.min(2,k+(Math.abs(d)<40?0:Math.sign(d)*(Math.abs(d)>W.h*.5?2:1))));panel.style.height='';setH(o[k]);gy=null;if(SEL>=0&&o[k]!=='full')aim(P[SEL].X,P[SEL].Y,34);redraw()};
panel.addEventListener('pointerup',drop);panel.addEventListener('pointercancel',drop);
panel.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.dataset?.grip){e.preventDefault();setH(panel.dataset.h==='full'?'half':'full')}});
// ---------- 성능 수치
const MV=[['포장도로 점수',900,'r',0],['험로 점수',900,'r',1],['속도',10,'v',0],['가속',10,'v',1],['포장 핸들링',10,'v',2],['험로 핸들링',10,'v',3],['튼튼함',10,'v',4],['판매가',0,'m',0],['등록비',0,'m',1]];
const MW=[['공격력',10,'v',0],['정확도',10,'v',1],['사거리',10,'v',2],['조작성',10,'v',3],['탄창',0,'g'],['가격',0,'m',0]];
const own=(j,m)=>m[2]==='g'?j.g??null:j[m[2]]?.[m[3]]??null;
const val=(j,m)=>{let v=own(j,m);if(v!=null)return[v,0];if(m[2]!=='m'&&j.d&&SK[j.d]){v=own(SK[j.d],m);if(v!=null)return[v,1]}return[null,0]};
const fmt=(v,m)=>v==null?'모름':/가|비$/.test(m[0])&&m[1]===0&&m[0]!=='탄창'?'$'+nf(v):m[1]===10?v.toFixed(1):nf(v);
const hasS=j=>(j.t==='v'?MV:MW).some(m=>val(j,m)[0]!=null);
function statBox(j){
  const L=j.t==='v'?MV:MW;if(!hasS(j))return`<h3>성능</h3><p>이 ${j.t==='v'?'차량':'무기'}의 수치를 공개한 출처를 찾지 못해 비워 뒀어요.</p>`;
  let any=0;const rows=L.map(m=>{const[v,b]=val(j,m);any|=b;if(v==null)return'';return`<div class="m${b?' base':''}"><span>${m[0]}</span>${m[1]?`<i><u style="width:${Math.min(100,v/m[1]*100)}%"></u></i>`:'<span></span>'}<b>${fmt(v,m)}</b></div>`}).join('');
  return`<h3>성능</h3>${rows}<p class="src">${j.q==='g'?'gta6spot 자료의 게임 화면 속도':'The Games Wiki가 옮긴 게임 화면 수치'}${any?`. 옅은 막대는 기본 모델 ${h(SK[j.d].n)}의 수치예요`:''}${j.x?`. 다른 출처는 ${h(j.x)}로 적었어요`:''}.</p>`;
}
// ---------- 자세히
const li=(a,t='ul')=>`<${t}${t==='ul'?' class="dot"':''}>${a.map(x=>`<li>${h(x)}</li>`).join('')}</${t}>`;
const look=n=>`<a class="btn" target="_blank" rel="noopener" href="https://www.google.com/search?udm=2&q=${encodeURIComponent('GTA 6 '+n)}">${ic('uiimage')}실제 모습 찾아보기</a>`;
function detail(i){
  const p=P[i],c=CAT[p.c],j=p.k&&SK[p.k],n=nameOf(p),src={og:'Open GTA 6 Map, GTAVIMap(GTA6Help)',o:'Open GTA 6 Map',g:'GTAVIMap(GTA6Help)'}[p.q];
  SEL=i;panel.hidden=false;setH('half');
  const fx=[...(p.w?[['얻는 법',p.w]]:[]),...(j?.lk?[['잠금',[...j.lk].map(k=>({K:'키 복제기 필요',L:'잠겨 있음',A:'경보',T:'위치 추적기'}[k])).join(', ')]]:[]),...(p.f||[]),...(p.o?[['위치',p.o]]:[])];
  panel.innerHTML=`<button class="grip" data-grip="1" aria-label="공략 크게 보기"></button><div class="pb"><div class="dt">${p.g0?`<div>${pic(p.g0,p.h==='r')}<div class="cap">${h(PN[p.g0])} 그림</div></div>`:dot(c.group,p.c)}<div><h2>${h(n[0])}</h2>${n[1]?`<div class="en" lang="en">${h(n[1])}</div>`:''}</div><button class="rb" data-back="1" aria-label="닫기">${ic('uix')}</button></div>
<div class="tags">${p.h==='r'?`<span class="tag hot">${p.c==='vehicle'?'희귀':'특별'}</span>`:p.h==='u'?'<span class="tag">희귀 여부 불확실</span>':''}<span class="tag">${h(p.p)}</span><span class="tag">${h(kindOf(p)||c.name)}</span><span class="tag">${ST[p.s]}</span></div>
${p.l?`<p class="warn">${ic('uiwarn')}<span>${h(/놓치면|못 얻/.test(p.l)?p.l:'놓칠 수 있어요. '+p.l)}</span></p>`:''}
<p class="guide">${p.g?h(p.g):`이 자리만의 설명은 자료에 없어요. ${h(c.sum)}`}</p>
${fx.length?`<dl class="facts">${fx.map(x=>`<dt>${h(x[0])}</dt><dd>${h(x[1])}</dd>`).join('')}</dl>`:''}
${!p.g&&c.how?.length?`<h3>${h(c.name)} 공략</h3>${li(c.how,'ol')}`:''}
${j?statBox(j):''}
<div class="act">${p.g0?look(n[1]||p.t):''}<a class="btn" href="#guide-${c.id}">${h(c.name)} 공략 전체</a></div>
<p class="src">${p.g0?'그림은 종류를 알아보게 직접 그린 것이라 실제 모습과 달라요. ':''}출처: ${src}. ${p.q==='og'?`두 자료의 핀 거리는 ${Math.round(p.d)}m예요.`:'제보로 모은 위치라 틀릴 수 있어요.'}</p></div><div class="pf" id="pf"></div>`;
  foot();if(V.s<5)V.s=7;aim(p.X,p.Y,34);
}
function foot(){const f=F.has(P[SEL].i);$('#pf').innerHTML=`<button class="btn" data-n="1">${ic('uigo')}다음 가까운 곳</button><button class="btn${f?'':' p'}" data-f="1" aria-pressed="${f}">${ic('uicheck')}${f?'찾음':'찾았어요'}</button>`}
function next(){const p=P[SEL],set=Q&&shown.includes(SEL)&&shown.length>1?shown:ids(q=>q.c===p.c&&(p.h!=='r'||q.h==='r'));let m=null;for(const i of set){if(i===SEL||F.has(P[i].i))continue;const r=dist(P[i],p);if(!m||r<m[0])m=[r,i]}if(m)go('p-'+pid(m[1]))}
// ---------- 찾기
const CHO='ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ',JUN='ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ',JON=['',...'ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ'];
const norm=s=>String(s||'').toLowerCase().normalize('NFC').replace(/ü/g,'u').replace(/[^가-힣ㄱ-ㅎㅏ-ㅣa-z0-9]/g,'');
const jamo=s=>{let o='';for(const c of s){const n=c.charCodeAt(0)-0xAC00;o+=n>=0&&n<11172?CHO[n/588|0]+JUN[(n%588)/28|0]+JON[n%28]:c}return o};
const cho=s=>{let o='';for(const c of s){const n=c.charCodeAt(0)-0xAC00;o+=n>=0&&n<11172?CHO[n/588|0]:c}return o};
const FO={ㄲ:'ㄱ',ㅋ:'ㄱ',ㄸ:'ㄷ',ㅌ:'ㄷ',ㅃ:'ㅂ',ㅍ:'ㅂ',ㅉ:'ㅈ',ㅊ:'ㅈ',ㅆ:'ㅅ',ㅐ:'ㅔ',ㅒ:'ㅔ',ㅖ:'ㅔ',ㅙ:'ㅚ',ㅞ:'ㅚ',ㅕ:'ㅓ',ㅑ:'ㅏ',ㅛ:'ㅗ',ㅠ:'ㅜ',ㅢ:'ㅣ',ㅟ:'ㅣ',ㅇ:''};
const fold=s=>[...jamo(s)].map(c=>FO[c]??c).join('').replace(/(.)\1/g,'$1');
function near(q,s,max){ // s 안에 q와 비슷한 부분이 있는지
  const n=q.length;let a=new Array(n+1);for(let i=0;i<=n;i++)a[i]=i;let best=n;
  for(let j=0;j<s.length;j++){let p=a[0];a[0]=0;let mn=0;for(let i=1;i<=n;i++){const t=a[i];a[i]=Math.min(p+(q[i-1]===s[j]?0:1),t+1,a[i-1]+1);p=t}if(a[n]<best){best=a[n];if(!best)return 0}}
  return best<=max?best:99}
const SYN={event:'이벤트 랜덤 무작위 돌발',side:'미션 부가 임무 모임 사이드',gang:'갱 조직 소굴 아지트',bank:'은행 뱅크',smash:'보석 전당포 쥬얼리 유리',payday:'대부 사채',store:'편의점 가게 상점 강도',towatm:'에이티엠 atm 현금인출기 현금 기계',safe:'금고 세이프 돈 비밀번호 번호',kittylab:'키티 실험실 마약 공장',scoop:'스쿱 컨테이너 상자',loot:'노란상자 루팅 박스 아이템 보급',package:'꾸러미 패키지 가방 마약 소포',flamingo:'플라밍고 홍학 코카인',meteorite:'운석 메테오 별똥별 돌',doubloon:'금화 동전 코인',treasure:'보물 침몰선 난파선 유물',watch:'시계 롤렉스',card:'카드 트레이딩 수집',magazine:'잡지 책 매거진',bookswap:'책 교환',waink:'웨잉크 사진 촬영 카메라',streetart:'거리 미술 작품 아트',mural:'벽화 그래피티',playlist:'음악 노래 재생목록 라디오',meditation:'명상 요가',bottle:'편지 유리병 병',underwater:'바닷속 잠수 수중 해저',easteregg:'이스터에그 비밀 숨겨진 유에프오 ufo 외계인 귀신',weapon:'총 총기 무기 건 웨폰',vehicle:'차 차량 자동차 탈것 카',clothing:'옷 의상 모자 가면',gun:'총포상 총가게 아뮤네이션 무기상점',fence:'장물 정비소 판매 도색',stunt:'스턴트 점프',bridge:'다리 비행',knife:'나이프 비행 칼치기',basejump:'낙하산 베이스점프 번지',race:'레이스 경주 시합',drone:'드론',hoop:'농구',range:'사격장 사격',arcade:'오락 당구 골프 게임',hunting:'사냥 동물 헌팅 악어 곰',fishing:'낚시 물고기'};
const EN={shark:'상어',cursed:'저주',soldier:'군인',explorer:'탐험가',silver:'은색',gold:'금색 황금',golden:'금색 황금',pink:'분홍 핑크',black:'검은 검정',red:'빨간 빨강',blue:'파란 파랑',purple:'보라',green:'초록',ghost:'유령 귀신',ghosts:'유령 귀신',dragon:'용 드래곤',dragonfly:'잠자리',spiderweb:'거미줄',bee:'벌',queen:'여왕',princess:'공주',king:'왕',police:'경찰',hunter:'사냥꾼',huntsman:'사냥꾼',assassin:'암살자',monster:'괴물',turtle:'거북',flamingo:'홍학',peacock:'공작새',skull:'해골',devil:'악마',thrax:'스랙스 쓰랙스',anime:'애니 만화',taxi:'택시',taxis:'택시',military:'군대 군용',helicopter:'헬기',boat:'보트 배'};
const enk=s=>toksE(s).map(t=>EN[t]||'').join(' ');const toksE=s=>String(s||'').toLowerCase().replace(/'s\b/g,'').match(/[a-z]+/g)||[];
const KS={heli:'헬리콥터 헬리',plane:'프로펠러기 경비행기',jet:'전용기 전투기',boat:'배 스피드보트',yacht:'배 요트',jetski:'수상오토바이 제트스키',sportbike:'바이크 모터사이클 레플리카',chopper:'바이크 할리 모터사이클',dirt:'바이크 산악 모터사이클',scooter:'바이크 스쿠터',bicycle:'자전거 bmx',super:'슈퍼카 스포츠카',tank:'탱크',atv:'사발이 4륜',mower:'잔디깎이',cart:'골프카트',truck:'트럭',work:'트럭 덤프',pickup:'트럭',oldpickup:'트럭 옛날',rifle:'라이플 소총 ar',sniper:'스나이퍼 스나',shotgun:'샷건',doublebarrel:'샷건 더블배럴',sawedoff:'샷건',smg:'스엠지 기관총',minismg:'스엠지 우지',pistol:'핸드건 피스톨',minipistol:'핸드건 피스톨',revolver:'핸드건 권총',lmg:'머신건',rocket:'로켓런처 바주카 rpg',launcher:'그레네이드',bladeknife:'나이프',bat:'배트',molotov:'몰로토프',armor:'갑옷 아머'};
function entity(o){o.f=o.x.map(norm).filter(Boolean);o.jj=o.f.map(jamo);o.cc=o.f.map(cho);o.zz=o.f.map(fold);o.kk=norm(o.kw);E.push(o)}
function index(){
  M.cats.forEach(c=>entity({y:'종류',r:'c-'+c.id,t:c.name,s:'종류 전체',n:c.n,ic:dot(c.group,c.id),x:[c.name,...(SYN[c.id]||'').split(' ')],kw:GN[c.group],b:12,a:null,c:c.id}));
  entity({y:'종류',r:'q-rarecar',t:'희귀 차량',s:'세트 차량만',n:M.gear.tier.vehicle_r,ic:pic('super',1),x:['희귀차량','희귀차','레어카','세트차량','스탠드아웃'],kw:'',b:14,fn:SPEC.rarecar[1]});
  entity({y:'종류',r:'q-raregun',t:'특별 총기·무기',s:'이름 있는 변형 무기',n:M.gear.tier.weapon_r,ic:pic('rifle',1),x:['특별총기','희귀총기','특별무기','유니크','고유무기','희귀무기'],kw:'',b:14,fn:SPEC.raregun[1]});
  const kc={};P.forEach(p=>{if(p.g0)kc[p.g0]=(kc[p.g0]||0)+1});for(const k in kc){const v=!!X.v[k]&&!X.w[k];entity({y:v?'차량':'총기·무기',r:(v?'v-':'w-')+k,t:PN[k],s:v?'차종 전체':'무기 종류 전체',n:kc[k],ic:pic(k),x:[PN[k],...(KS[k]||'').split(' ')],kw:'',b:10,fn:p=>p.g0===k})}
  AREA.forEach(a=>entity({y:'지역',r:'a-'+a.i,t:a.n,s:'이 지역의 모든 자리',n:a.c,ic:dot('gear','uipin'),x:[a.n],kw:'지역',b:11}));
  SJ.forEach(j=>{const a=BYK[j.id]||[];if(!a.length&&!j.h)return;const n=modelName(j);entity({y:j.t==='v'?'차량':'총기·무기',r:a.length===1?'p-'+pid(a[0]):'k-'+j.id,no:!a.length,t:n[0],en:n[1],s:[j.h?(j.t==='v'?'희귀':'특별'):'',PN[j.g0]||j.k].filter(Boolean).join(' · '),n:a.length,ar:a.length===1?P[a[0]].p:'',ic:j.g0?pic(j.g0,j.h):dot('gear',j.t==='v'?'vehicle':'weapon'),x:[n[0],j.n,(j.ab||'')+n[0],n[1]],kw:enk(j.n)+(j.k||'')+(PN[j.g0]||'')+(j.t==='v'?'차 차량':'총 총기 무기')+(j.h?'희귀 특별 레어':'')+(j.s||''),b:j.h?6:4,fn:p=>p.k===j.id})});
  const g=new Map();P.forEach((p,i)=>{if(p.k&&p.h!=='m')return;const k=p.c+'|'+p.t;let o=g.get(k);o?o.push(i):g.set(k,[i])});
  for(const a of g.values()){const p=P[a[0]],n=nameOf(p);if(a.length>1&&CAT[p.c].name===p.t)continue;entity({y:p.c==='vehicle'?'차량':p.c==='weapon'?'총기·무기':'이벤트와 자리',r:a.length>1?'t-'+a[0]:'p-'+pid(a[0]),t:n[0],en:p.g0?n[1]:'',s:kindOf(p)||CAT[p.c].name,n:a.length,ar:a.length===1?p.p:'',ic:face(p),x:[n[0],p.t,p.e||'',p.n||''],kw:CAT[p.c].name+(SYN[p.c]||'')+(p.g0?enk(p.t)+kindOf(p):''),g:norm(a.slice(0,6).map(i=>P[i].g||'').join(' ')),b:0,fn:(q=>z=>z.c===q.c&&z.t===q.t)(p)})}
}
function score(tk,o,fz){
  let b=0;const len=tk.t.length;
  for(let i=0;i<o.f.length;i++){const f=o.f[i];if(f===tk.t)return 100;if(f.startsWith(tk.t))b=Math.max(b,88-Math.min(12,(f.length-len)*.5));else if(len>1&&f.includes(tk.t))b=Math.max(b,74-Math.min(10,(f.length-len)*.4));
    else if(tk.c){if(len>1&&o.cc[i].includes(tk.t))b=Math.max(b,o.cc[i]===tk.t?92:o.cc[i].startsWith(tk.t)?70:58)}
    else if(tk.h&&len>1&&o.jj[i].includes(tk.j))b=Math.max(b,64)}
  if(b)return b;if(o.kk.includes(tk.t))return 50;if(!tk.c&&len>1&&o.g?.includes(tk.t))return 26;
  if(fz&&!tk.c&&tk.z.length>3){const mx=tk.z.length>9?2:1;for(const z of o.zz){const d=near(tk.z,z,mx);if(d<=mx)b=Math.max(b,46-d*9-Math.min(8,Math.max(0,z.length-tk.z.length)*.4))}}
  return b}
const tok=t=>{const n=norm(t);return{t:n,j:jamo(n),z:fold(n),c:/^[ㄱ-ㅎ]+$/.test(n),h:/[가-힣]/.test(n)}};
function query(s){
  let ws=s.trim().split(/\s+/).map(norm).filter(Boolean),area=null;if(!ws.length)return{hit:[]};
  // 지역 이름을 먼저 떼어 낸다. "겔혼 금고", "바이스시티 운석"
  const full=ws.join('');let best=0;for(const a of AREA){const n=norm(a.n);for(const k of[n,...a.n.split(' ').map(norm).filter(x=>x.length>1&&!['바이스','비치','시티','카운티','베이','키','섬','스프링스','포트','리틀','공항'].includes(x))])if(full.includes(k)&&k!==full&&k.length>best){best=k.length;area={...a,k}}}
  if(area)ws=ws.join(' ').split(' ').map(w=>w.replace(area.k,'')).filter(Boolean);
  if(area&&!ws.length){const r=full.replace(area.k,'');ws=r?[r]:[]}
  const run=(ws,area,fz)=>{const T=ws.map(tok),J=tok(ws.join('')),out=[];
    for(const o of E){if(area&&(o.y==='지역'||o.no))continue;let m=0;if(T.length>1){for(const t of T){const v=score(t,o,fz);if(!v){m=0;break}m+=v/T.length}}m=Math.max(m,score(J,o,fz));if(!m)continue;let n=o.n;if(area){n=(o.c?AC[area.n]?.[o.c]:0)??0;if(!o.c)n=o.fn?P.reduce((s,p)=>s+(p.p===area.n&&o.fn(p)?1:0),0):0;if(!n)continue}out.push([m+o.b,o,n])}return out};
  const top=(w,a)=>{let r=run(w,a,false);let fz=false;if(r.filter(x=>x[0]>=50).length<3){const s=new Set(r.map(x=>x[1]));const f=run(w,a,true).filter(x=>!s.has(x[1]));if(f.length){fz=!r.length;r=r.concat(f)}}return{hit:r.sort((x,y)=>y[0]-x[0]||y[2]-x[2]),fz}};
  if(area){const r=top(ws,area);if(r.hit.length)return{...r,area}}
  const all=s.trim().split(/\s+/).map(norm).filter(Boolean),r=top(all,null);if(r.hit.length)return r;
  if(all.length===1)for(let i=1;i<full.length;i++){const z=run([full.slice(0,i),full.slice(i)],null,false).filter(x=>x[0]>=40);if(z.length)return{hit:z.sort((x,y)=>y[0]-x[0])}} // 붙여 쓴 두 낱말
  const any=new Map();for(const w of all)if(w.length>1)for(const x of run([w],null,true)){const o=any.get(x[1]);if(!o||o[0]<x[0])any.set(x[1],x)}
  return{hit:[...any.values()].sort((x,y)=>y[0]-x[0]),fz:true};
}
const AC={};let R=null;
const ROW=(o,n,area)=>`<${o.no?'div':'button'} class="row${o.ic.includes('class="pic')?'':' i'}" ${o.no?'':`data-r="${h(o.r)}"${area?` data-area="${h(area.n)}"`:''}`}>${o.ic}<span><b>${h((area?area.n+' ':'')+o.t)}</b>${o.en?`<small lang="en">${h(o.en)}</small>`:''}<small>${h([o.s,area?'':o.ar].filter(Boolean).join(' · '))}</small></span><span>${o.no?'위치 모름':n>1?nf(n)+'곳':''}</span></${o.no?'div':'button'}>`;
function results(lim={}){
  const s=$('#q').value,b=$('#fr');if(!s.trim())return blank();
  const t0=performance.now();R=query(s);R.ms=performance.now()-t0;const{hit,area,fz}=R;
  if(!hit.length){b.innerHTML=`<p style="padding:18px 0">"${h(s.trim())}"에 맞는 것이 없어요. 글자 수를 줄이거나 아래 종류에서 골라 보세요.</p><a class="btn p" href="#kinds">모든 종류 보기</a>`;return}
  const G={};for(const x of hit)(G[x[1].y]??=[]).push(x);const best=hit[0];
  const ord=Object.keys(G).sort((a,c)=>G[c][0][0]-G[a][0][0]);
  b.innerHTML=(fz?`<p class="src" style="margin:8px 0">똑같은 이름은 없어서 비슷한 이름을 찾았어요.</p>`:'')+`<div class="go">${ROW(best[1],best[2],area).replace('class="row','style="border:0;padding:0" class="row')}</div>`+ord.map(k=>{const a=G[k].filter(x=>x!==best),n=lim[k]||6;return a.length?`<h3>${k}</h3>${a.slice(0,n).map(x=>ROW(x[1],x[2],area)).join('')}${a.length>n?`<button class="btn" data-lim="${h(k)}" style="width:100%">${k} ${nf(a.length-n)}개 더 보기</button>`:''}`:''}).join('');
}
function blank(){
  const ex=['비텔로','헬기','KZ-59','겔혼 금고','저격총','UFO','ㅇㅁㄹㅅ','악어'];
  $('#fr').innerHTML=(store.recent.length?`<h3>최근에 찾은 말</h3><div class="sug">${store.recent.map(x=>`<button class="f" data-s="${h(x)}">${h(x)}</button>`).join('')}</div>`:'')+`<h3>이렇게 찾아 보세요</h3><div class="sug">${ex.map(x=>`<button class="f" data-s="${x}">${x}</button>`).join('')}</div><p class="src">한글, 영어, 초성으로 찾을 수 있어요. 띄어쓰기나 글자가 조금 틀려도 비슷한 이름을 찾아요. 지역을 함께 적으면 그 지역만 보여요.</p><h3>종류로 고르기</h3><div class="kg">${M.cats.filter(c=>['event','safe','loot','meteorite','easteregg','card','treasure','hunting'].includes(c.id)).map(c=>kbtn(c)).join('')}</div>`;
}
const kbtn=c=>`<a class="k" href="#c-${c.id}">${dot(c.group,c.id)}<span>${h(c.name)}<small>${nf(c.n)}곳</small></span></a>`;
const q=$('#q');let qt=0;q.addEventListener('input',()=>{clearTimeout(qt);qt=setTimeout(()=>{$('#fr').scrollTop=0;results()},90)});
q.addEventListener('keydown',e=>{if(e.key==='Enter'){clearTimeout(qt);results();q.blur()}});
const LIM={};
$('#fr').addEventListener('click',e=>{const b=e.target.closest('button,a');if(!b)return;const d=b.dataset;
  if(d.s){q.value=d.s;return results()}if(d.lim){LIM[d.lim]=(LIM[d.lim]||6)+20;const y=$('#fr').scrollTop;results(LIM);$('#fr').scrollTop=y;return}
  if(d.r){const s=q.value.trim();if(s){store.recent=[s,...store.recent.filter(x=>x!==s)].slice(0,8);keep()}PRE=d.area||'';go(d.r)}});
let PRE='';
$('#openfind').onclick=()=>{go('find');q.value='';results();q.focus()};
$('#fb').onclick=()=>back();
// ---------- 종류
let MUL=false;
function kinds(){
  $('#vkinds').innerHTML=`<h2>모든 종류</h2><p class="lead">누르면 지도와 목록이 함께 열려요.</p><div class="act" style="margin:0 0 6px"><button class="btn${MUL?' p':''}" data-m="1" aria-pressed="${MUL}" style="${MUL?'background:var(--pri)':''}">${MUL?'고르기 끝내기':'여러 종류 함께 보기'}</button>${MUL?`<button class="btn p" data-see="1" ${store.multi.length?'':'hidden'}>${nf(store.multi.length)}종류 지도에서 보기</button>`:''}</div>
${MUL?'':`<h3>희귀한 것만</h3><div class="kg"><a class="k" style="grid-template-columns:78px 1fr" href="#q-rarecar"><svg class="pic rare" style="width:78px;height:39px" viewBox="0 0 120 60"><use href="#g-super"/></svg><span>희귀 차량<small>${nf(M.gear.tier.vehicle_r)}곳</small></span></a><a class="k" style="grid-template-columns:78px 1fr" href="#q-raregun"><svg class="pic rare" style="width:78px;height:39px" viewBox="0 0 120 60"><use href="#g-rifle"/></svg><span>특별 총기<small>${nf(M.gear.tier.weapon_r)}곳</small></span></a></div>`}
${M.groups.map(([g,n])=>`<h3>${n}</h3><div class="kg">${M.cats.filter(c=>c.group===g).map(c=>MUL?`<button class="k" data-c="${c.id}" aria-pressed="${store.multi.includes(c.id)}">${dot(g,c.id)}<span>${h(c.name)}<small>${nf(c.n)}곳</small></span></button>`:kbtn(c)).join('')}</div>`).join('')}`;
}
$('#vkinds').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset,v=$('#vkinds'),y=v.scrollTop;if(d.m)MUL=!MUL;if(d.see)return go('q-multi');if(d.c)store.multi=store.multi.includes(d.c)?store.multi.filter(x=>x!==d.c):[...store.multi,d.c];keep();kinds();v.scrollTop=y});
function guide(id){
  const c=CAT[id];if(!c)return go('kinds');const G=M.gear,f=ids(p=>p.c===id&&F.has(p.i)).length;
  const rare=id==='vehicle'?`<h3>희귀 차량</h3><p>25개 세트의 특별 차량 ${G.v.rare}대를 희귀로 표시했어요. 이 중 ${G.v.rarePin}대의 위치가 있어요.</p><h3>위치를 못 찾은 희귀 차량</h3><p>${h(G.v.missing.join(', '))}</p>`:id==='weapon'?`<h3>특별 총기·무기</h3><p>이름이 따로 있는 변형 무기 ${G.w.rare}개를 특별로 표시했어요. 이 중 ${G.w.rarePin}개의 위치가 있어요.</p><h3>위치를 못 찾은 특별 총기</h3><p>${h(G.w.missing.join(', '))}</p><h3>놓칠 수 있는 무기</h3><ul class="dot">${SJ.filter(j=>j.l).map(j=>`<li><b>${h(j.n)}</b>: ${h(j.l)}</li>`).join('')}</ul>`:'';
  const v=$('#vguide');v.innerHTML=`<div style="display:flex;gap:10px;align-items:center;margin-bottom:10px"><button class="rb" data-back="1" aria-label="뒤로">${ic('uiback')}</button>${dot(c.group,id)}<h2 style="font:400 28px/1.1 'Do Hyeon','IBM Plex Sans KR',sans-serif">${h(c.name)}</h2></div><p class="guide">${h(c.sum)}</p>
<div class="act" style="margin:0 0 12px"><a class="btn p" href="#c-${id}">지도에서 ${nf(c.n)}곳 보기</a></div>
${c.how?.length?`<h3>이렇게 하세요</h3>${li(c.how,'ol')}`:''}${c.note?`<p class="warn">${ic('uiwarn')}<span>${h(c.note)}</span></p>`:''}
<dl class="facts">${[['여는 때',c.unlock],['준비물',c.gear],['보상',c.reward],['필요한 수',c.need],['내 진행',`${nf(f)} / ${nf(c.n)}`]].filter(x=>x[1]).map(x=>`<dt>${x[0]}</dt><dd>${h(x[1])}</dd>`).join('')}</dl>${rare}
${c.links?.length?`<h3>참고한 글</h3><ul class="dot">${c.links.filter(l=>/^https:\/\//.test(l[1])).map(l=>`<li><a href="${h(l[1])}" target="_blank" rel="noopener">${h(l[0])}</a></li>`).join('')}</ul>`:''}`;v.scrollTop=0;
}
$('#vguide').addEventListener('click',e=>{if(e.target.closest('[data-back]'))back()});
// ---------- 도감
const C={t:'v',rare:true,k:'',m:0,q:'',n:30,pick:[]};
function book(){
  const L=C.t==='v'?MV:MW,A=SJ.filter(j=>j.t===C.t),ks=[...new Set(A.map(j=>PN[j.g0]).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'ko'));if(C.m>=L.length)C.m=0;
  $('#vbook').innerHTML=`<h2>차·총 도감</h2><div class="seg"><button data-t="v" aria-pressed="${C.t==='v'}">차량</button><button data-t="w" aria-pressed="${C.t==='w'}">총기·무기</button></div>
<div class="ctl"><input id="sq" type="search" placeholder="이름으로 찾기" aria-label="도감에서 이름으로 찾기"><select id="sr" aria-label="희귀 여부"><option value="1">${C.t==='v'?'희귀 차량만':'특별한 것만'}</option><option value="0">기본까지 모두</option></select><select id="sk" aria-label="종류"><option value="">모든 종류</option>${ks.map(k=>`<option>${h(k)}</option>`).join('')}</select><select id="sm" aria-label="정렬 기준">${L.map((m,i)=>`<option value="${i}">${m[0]} 순</option>`).join('')}</select></div><div id="cmp"></div><div id="sl"></div>
<p class="src">그림은 차종과 총 종류를 알아보게 직접 그린 것이라 실제 모습과 달라요. 수치는 공개 위키가 게임 화면에서 옮긴 값이에요. 실제로 달려 잰 최고 속도와 총의 연사 속도는 믿을 만한 숫자를 찾지 못했어요.</p>`;
  $('#sr').value=C.rare?1:0;$('#sk').value=ks.includes(C.k)?C.k:(C.k='');$('#sm').value=C.m;$('#sq').value=C.q;
  const on=(id,f)=>{$(id).onchange=e=>{f(e.target.value);C.n=30;slist()}};on('#sr',v=>C.rare=v==='1');on('#sk',v=>C.k=v);on('#sm',v=>C.m=+v);$('#sq').oninput=e=>{C.q=e.target.value;C.n=30;slist()};
  slist();
}
function slist(){
  const L=C.t==='v'?MV:MW,m=L[C.m],t=C.q.trim()?tok(C.q):null;
  let A=SJ.filter(j=>j.t===C.t&&(!C.rare||j.h)&&(!C.k||PN[j.g0]===C.k));
  if(t){const f=j=>{const o=E.find(e=>e.r==='k-'+j.id)||(j._o??=(()=>{const n=modelName(j),x=[n[0],j.n,n[1]].map(norm);return{f:x,jj:x.map(jamo),cc:x.map(cho),zz:x.map(fold),kk:''}})());return score(t,o,true)};A=A.map(j=>[f(j),j]).filter(x=>x[0]>0).sort((a,b)=>b[0]-a[0]);const top=A[0]?.[0]||0;A=A.filter(x=>top<50||x[0]>=50).map(x=>x[1])}
  A=A.map(j=>[j,...val(j,m)]);if(!t)A.sort((a,b)=>(b[1]??-1)-(a[1]??-1)||modelName(a[0])[0].localeCompare(modelName(b[0])[0],'ko'));
  const un=A.filter(a=>a[1]==null).length;
  $('#sl').innerHTML=`<p class="src" style="margin:4px 0 8px">${nf(A.length)}개.${un?` ${m[0]} 수치를 모르는 것 ${nf(un)}개.`:''}</p>`+A.slice(0,C.n).map(([j,v,b])=>{const n=modelName(j),on=C.pick.includes(j.id);return`<div class="st"><div class="h">${j.g0?pic(j.g0,j.h):'<span></span>'}<div><b>${h(n[0])}</b>${n[1]!==n[0]?`<small lang="en">${h(n[1])}</small>`:''}<small>${h([PN[j.g0]||j.k,j.s&&j.s+' 세트'].filter(Boolean).join(' · '))}</small></div><div style="text-align:right"><strong>${fmt(v,m)}${b?'*':''}</strong></div></div>
<div class="nums">${L.map((x,i)=>{const[a,z]=val(j,x);return i===C.m||a==null?'':`<span>${x[0]}<b>${fmt(a,x)}${z?'*':''}</b></span>`}).join('')}</div>
<div class="act" style="margin-top:4px">${j.p?`<button class="btn p" data-k="${j.id}">위치 ${nf(j.p)}곳</button>`:'<span class="src" style="margin:0;align-self:center">위치 모름</span>'}<button class="btn" data-v="${j.id}" aria-pressed="${on}" aria-label="${h(n[0])} 나란히 비교">${on?'비교 중':'비교'}</button><a class="btn" target="_blank" rel="noopener" href="https://www.google.com/search?udm=2&q=${encodeURIComponent('GTA 6 '+n[1])}" aria-label="${h(n[0])} 실제 모습 찾아보기">실제 모습</a></div></div>`}).join('')+(A.length>C.n?`<button class="btn" data-more="1" style="width:100%">더 보기</button>`:'')+(A.length?'<p class="src">* 이 차 자체의 수치가 없어 기본 모델 수치를 적었어요.</p>':'<p>맞는 이름이 없어요. 기본까지 모두로 바꿔 보세요.</p>');
  const pk=C.pick.map(k=>SK[k]).filter(j=>j.t===C.t);
  $('#cmp').innerHTML=pk.length<1?'':`<div class="cmp"><table><tr><td>비교</td>${pk.map(j=>`<th scope="col">${h(modelName(j)[0])}</th>`).join('')}</tr>${L.map(x=>{const vs=pk.map(j=>val(j,x)),mx=Math.max(...vs.map(v=>v[0]??-1));return`<tr><td>${x[0]}</td>${vs.map(v=>`<td class="${pk.length>1&&x[0]!=='가격'&&x[0]!=='등록비'&&v[0]===mx&&mx>=0?'best':''}">${fmt(v[0],x)}${v[1]?'*':''}</td>`).join('')}</tr>`}).join('')}</table>${pk.length<2?'<p class="src">하나 더 고르면 나란히 비교돼요. 세 개까지 돼요.</p>':''}</div>`;
}
$('#vbook').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.t){C.t=d.t;C.k='';C.m=0;C.q='';C.n=30;book()}else if(d.more){C.n+=40;slist()}else if(d.k){const a=BYK[d.k];a.length===1?go('p-'+pid(a[0])):go('k-'+d.k)}
  else if(d.v){C.pick=C.pick.includes(d.v)?C.pick.filter(k=>k!==d.v):[...C.pick.filter(k=>SK[k].t===C.t),d.v].slice(-3);const y=$('#vbook').scrollTop;slist();$('#vbook').scrollTop=y}});
// ---------- 진행과 자료
function mine(){
  const n={};let t=0;for(const k of F){const i=IDX[k];if(i!=null){n[P[i].c]=(n[P[i].c]||0)+1;t++}}
  const G=M.gear,rv=P.filter(p=>p.h==='r'&&F.has(p.i)),fk=c=>new Set(rv.filter(p=>p.c===c).map(p=>p.k)).size,A=(u,s)=>`<a href="${u}" target="_blank" rel="noopener">${s}</a>`;
  $('#vmine').innerHTML=`<h2>내 진행</h2><p><span class="big">${nf(t)}</span> / ${nf(M.total)}곳 찾음</p><div class="prog"><u style="width:${t/M.total*100}%"></u></div><p class="src">${sync}.</p>${t?'<div class="act"><a class="btn p" href="#q-found">찾은 곳 다시 보기</a></div>':''}
<dl class="facts"><dt>희귀 차량</dt><dd>${fk('vehicle')} / ${G.v.rare}대</dd><dt>특별 총기·무기</dt><dd>${fk('weapon')} / ${G.w.rare}개</dd></dl>
${M.cats.filter(c=>n[c.id]).map(c=>`<div style="margin:12px 0"><div style="display:flex;justify-content:space-between"><span>${h(c.name)}</span><b>${nf(n[c.id])} / ${nf(c.n)}</b></div><div class="prog"><u style="width:${n[c.id]/c.n*100}%"></u></div></div>`).join('')||'<p>핀을 열고 "찾았어요"를 누르면 종류별 진행이 여기 쌓여요.</p>'}
<h3>얼마나 믿을 수 있나요</h3><p>핀 ${nf(M.total)}곳은 두 공개 지도 자료를 맞춰 본 결과예요. 게임에서 직접 확인하지는 않았어요.</p>
<dl class="facts"><dt>두 자료가 겹침</dt><dd>${nf(M.status[2])}곳</dd><dt>한 자료에만 있음</dt><dd>${nf(M.status[1])}곳</dd><dt>위치 불확실</dt><dd>${nf(M.status[0])}곳. 점선 테두리 핀</dd><dt>자리별 설명 없음</dt><dd>${nf(M.nog)}곳. 종류 공략을 대신 보여요</dd></dl>
<h3>차량과 총기</h3><dl class="facts"><dt>희귀 차량</dt><dd>${G.v.rare}대 중 위치 ${G.v.rarePin}대, 성능 ${G.v.rareStat+G.v.rareBase}대(이 중 ${G.v.rareBase}대는 기본 모델 수치)</dd><dt>그 밖의 차량</dt><dd>기본 모델 ${G.v.modelStat}종의 성능</dd><dt>특별 총기·무기</dt><dd>${G.w.rare}개 중 위치 ${G.w.rarePin}개, 성능 ${G.w.rareStat}개</dd><dt>기본 총기</dt><dd>${G.w.models}종 중 성능 ${G.w.modelStat}종</dd><dt>그림</dt><dd>차종 ${G.pic.vk}가지와 무기 종류 ${Object.keys(X.w).length}가지를 직접 그림</dd></dl>
<h3>구역 경계</h3><p>게임의 공식 경계가 아니에요. 구역 이름이 붙은 공개 위치 5,600여 곳을 써서 땅을 나눈 어림이에요. 이름 붙은 위치의 10%를 숨기고 맞혀 보니 92%가 맞았어요. 점선은 이름 붙은 자리가 여섯 곳이 안 돼 더 많이 어림한 구역이에요. 카운티 이름은 마을 밖에 남은 땅을 뜻해요.</p>
<h3>빠진 것</h3><ul class="dot"><li>무작위 이벤트는 공식 목록이 없어 이것이 전부라고 말할 수 없어요.</li><li>GTA 온라인은 아직 나오지 않아 스토리 모드만 다뤄요.</li><li>실측 최고 속도와 총의 연사 속도는 믿을 만한 숫자를 찾지 못했어요.</li><li>배, 비행기, 골프 카트의 성능은 대부분 비어 있어요.</li><li>게임 속 실제 그림은 저작권이 있어 넣지 않았어요. "실제 모습 찾아보기"로 새 창에서 볼 수 있어요.</li><li>다른 공략 사이트의 지도와 표는 재사용 허락이 없어 옮기지 않았어요. 그곳에만 있는 자리는 여기 없을 수 있어요.</li></ul>
<h3>자료 출처</h3><ul class="dot"><li>위치와 지형: Map data from ${A('https://github.com/fbritoferreira/gta6','Open GTA 6 Map (fbritoferreira)')}, ${A('https://creativecommons.org/licenses/by/4.0/deed.ko','CC BY 4.0')}. 이름과 설명을 한국어로 옮기고 다듬었어요.</li><li>위치: Location data: ${A('https://jeanropke.github.io/GTAVIMap/','GTAVIMap by jeanropke')}. 게임 권리자의 권리를 지키는 한 다시 쓸 수 있다는 GTAVIMap의 조건을 따라요.</li><li>구역 이름이 붙은 건물 위치: ${A('https://map.gtadb.org','GTA VI Landmarks Data')}, ${A('https://creativecommons.org/licenses/by/4.0/deed.ko','CC BY 4.0')}. 이것과 Open GTA 6 Map, GTA6Help의 지역 이름으로 구역 경계를 어림했어요.</li><li>위치와 지역 이름: Map data: ${A('https://gta6help.com/map/data/','GTA6Help')}, ${A('https://creativecommons.org/licenses/by/4.0/deed.ko','CC BY 4.0')}. GTAVIMap 자료도 여기서 받아 위 지도와 맞춰 봤어요.</li><li>성능 수치: ${A('https://thegameswiki.com/gta6/wiki/unique-weapons','The Games Wiki')}, ${A('https://creativecommons.org/licenses/by-nc-sa/4.0/deed.ko','CC BY-NC-SA 4.0')}. 이름을 한글로 옮기고 표로 다시 정리했어요. 성능 자료(stats.json)도 같은 조건으로만 다시 쓸 수 있고 돈벌이에는 못 써요.</li><li>일부 오토바이 속도: ${A('https://github.com/genus-garland/gta6-vehicles','gta6-vehicles')}, MIT.</li><li>기본 총기 가격: ${A('https://allthings.how/gta-6-best-guns-stats','All Things How')}가 적은 게임 속 상점 가격.</li><li>놓칠 수 있는 무기: ${A('https://www.powerpyx.com/gta-6-all-weapon-variants-locations/','PowerPyx')}의 안내를 확인해 우리말로 정리.</li><li>종류 아이콘: ${A('https://phosphoricons.com','Phosphor Icons')}, MIT. 차와 총 그림은 직접 그렸어요.</li></ul>
<p class="src">Rockstar Games와 관계없는 팬 지도예요. 자료 기준일 2026년 12월 29일.</p>`;
}
// ---------- 화면 바꾸기
const trail=[];let popping=false;
const go=x=>{if(location.hash==='#'+x)route();else location.hash=x};
const back=()=>{if(trail.length>1){popping=true;trail.pop();const to=trail[trail.length-1];history.length>1?history.back():go(to);setTimeout(()=>{if(popping&&location.hash!=='#'+to){go(to)}popping=false},250)}else go('map')};
function route(){
  const r=decodeURIComponent(location.hash.slice(1))||'map',v=r.split('-')[0];
  if(popping)popping=false;else if(trail[trail.length-2]===r)trail.pop();else if(trail[trail.length-1]!==r)trail.push(r);
  if(v!=='find'){$('#find').classList.remove('on');q.blur()}
  const full={kinds:'kinds',guide:'guide',book:'book',mine:'mine'}[v];
  if(v==='find'){$('#find').classList.add('on');if(P.length)results();return}
  TAP=null;VIEW=full||'map';mouse=null;hover();for(const k of['kinds','guide','book','mine'])$('#v'+k).classList.toggle('on',k===full);
  document.querySelectorAll('nav a').forEach(a=>a.hash==='#'+(full==='guide'?'kinds':VIEW)?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
  if(!P.length)return;
  if(full){({kinds,guide:()=>guide(r.slice(6)),book,mine})[full]();return}
  if(v==='p'){const i=IDX[r.slice(2)];if(i!=null){if(Q&&!Q.a.includes(i)){Q=null;refilter()}return detail(i)}}
  const was=SEL;SEL=-1;
  if(v==='map'){const had=Q;Q=null;refilter();homePanel();if(had||was>=0&&V.s>3)home0();return redraw()}
  const n=makeQ(r);if(!n)return go('map');
  if(Q?.id===n.id&&!PRE){n.a.length!==Q.a.length&&(Q=n);refilter();listPanel();if(was>=0)fit(shown.length>400?shown:shown);return}
  Q=n;Object.assign(FL,{area:PRE,kind:'',sort:'near',unf:false,n:40});PRE='';if(Q.area)FL.area='';panel.dataset.h='half';refilter();panel.hidden=false;listPanel();fit(shown);listRows();
}
addEventListener('hashchange',route);
addEventListener('keydown',e=>{if(e.key==='Escape'&&location.hash.length>1&&location.hash!=='#map')back()});
new ResizeObserver(()=>{const first=!W.w;cache=null;size();if(P.length&&first)home0()}).observe(stage);
new MutationObserver(()=>{colors();redraw()}).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
matchMedia('(prefers-color-scheme:dark)').addEventListener?.('change',()=>{colors();redraw()});
document.fonts?.ready.then(()=>{SP.clear();redraw()});
colors();
const start=async()=>{
  try{
    const[a,b,c,ar]=await Promise.all([load('points.json'),load('base.json'),load('stats.json'),load('areas.json').catch(()=>({}))]);
    P=a;SJ=c;c.forEach(j=>SK[j.id]=j);const ac={};
    P.forEach((p,i)=>{p.X=(p.x+16384)/32;p.Y=(16384-p.y)/32;IDX[p.i]=IDX[p.i.replace(':','_')]=i;if(p.k)(BYK[p.k]??=[]).push(i);(ac[p.p]??=[]).push(i);const z=AC[p.p]??={};z[p.c]=(z[p.c]||0)+1});
    const md=v=>v.sort((a,b)=>a-b)[v.length>>1];
    AREA=Object.entries(ac).filter(([n,l])=>(l.length>=8||ar[n])&&n!=='레오니다 외곽').map(([n,l])=>({n,c:l.length,X:md(l.map(i=>P[i].X)),Y:md(l.map(i=>P[i].Y))})).sort((a,b)=>b.c-a.c).map((a,i)=>({...a,i}));
    zones(ar);build(b);index();$('#load').remove();size();shown=ids(()=>true);
    const xs=P.map(p=>p.X).sort((a,b)=>a-b),ys=P.map(p=>p.Y).sort((a,b)=>a-b),n=P.length,lo=n*.004|0;
    HB={x:(xs[lo]+xs[n-1-lo])/2,y:(ys[lo]+ys[n-1-lo])/2,w:(xs[n-1-lo]-xs[lo])*1.06,h:(ys[n-1-lo]-ys[lo])*1.04};
    homePanel();home0();if(!store.zh&&ZN.length){const m=matchMedia('(hover:hover)').matches;$('#hint').textContent=m?'지도에 마우스를 올리면 구역 경계가 보여요':'지도의 빈 곳을 누르면 구역 경계가 보여요';$('#hint').hidden=false;setTimeout(()=>{$('#hint').hidden=true},9000)}route();cloud();
  }catch(e){$('#lt').textContent='지도 자료를 불러오지 못했어요';$('#ln').innerHTML='<button class="btn p" id="rt">다시 불러오기</button>';$('#rt').onclick=()=>{for(const k in got)delete got[k];$('#lt').textContent='지도 자료를 불러오고 있어요';prog();start()};console.error(e)}
};start();
window.__app={V,W,FL,store,F,C,query,tap,zoom,go,back,draw,get P(){return P},get E(){return E},get Q(){return Q},get R(){return R},get SEL(){return SEL},get shown(){return shown},get hits(){return hits},get AREA(){return AREA},get ZN(){return ZN},get HOV(){return HOV},get TAP(){return TAP},zoneAt};
}
