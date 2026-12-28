const C=require('/root/game/core.js');
function play(strat,hours){const s=C.fresh(0);const b=new C.Battle(s,{rnd:C.rng(7)});const lv=[];let t=0;const plan={bal:['str','vit','agi'],atk:['str','agi','sen'],none:[],wil:['str','vit','wil']}[strat];let i=0;
 for(;t<hours*3600;t+=.05){b.step(.05);for(const e of b.events)if(e.t==='level')lv.push(e.lv+'@'+(t/60).toFixed(1));b.events.length=0;while(s.pts&&plan.length)C.spend(s,plan[i++%plan.length],1);while(strat!=='none'&&C.upgrade(s));}
 const r=C.rate(s);const o=C.offline(Object.assign({},s,{savedAt:0}),8*3600e3);const s2=JSON.parse(JSON.stringify(s));C.addPending(s2,o);C.claim(s2);
 console.log(strat,hours+'h',lv.join(' '),'| best',s.best,'deaths',s.deaths,'wpn',s.weapon,'kills',s.kills,'exp/s',r.exp.toFixed(2),'8h→Lv',s2.lv);}
play('none',1);play('bal',1);play('atk',1);play('wil',1);play('bal',4);
console.time('rate');C.rate(C.fresh(0));console.timeEnd('rate');
