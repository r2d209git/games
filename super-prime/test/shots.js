const boot=require('./harness'),C=require('/root/game/core.js'),fs=require('fs');
const mk=(o)=>({'superprime.save':JSON.stringify(Object.assign(C.fresh(Date.UTC(2026,11,26,3)),{lv:22,str:26,agi:16,vit:26,sen:14,wil:10,totalExp:1e6,gifts:['web','cut','light']},o))});
(async()=>{const w=+(process.argv[3]||390),h=+(process.argv[4]||594);
 for(const [d,gift,name] of [[3,'web','z1'],[15,'cut','b1'],[18,'cut','z2'],[30,'web','b2'],[33,'light','z3'],[45,'light','b3']]){
  if(process.argv[2]&&!name.match(process.argv[2]))continue;
  const a=await boot({w,h,dpr:1.5,storage:mk({depth:d,best:d,check:d,gift})});const r=C.rng(d);let n=0;const seen={};
  const S=a.g.scene,on=S.on.bind(S);let ev=[];S.on=e=>{on(e);ev.push(e.t)};a.run(.8);a.shot(`/root/g/${name}-title.png`);
  const bot=()=>C.bot(a.g.B,.55,r);
  for(let i=0;i<1400;i++){ev=[];bot();if(S.b.boss)S.b.hp=Math.max(S.b.hp,S.b.D.hp*.6);a.run(1/30);
   const want=S.cine>0&&S.cine<1.2?'intro':ev.includes('boom')?'boom':ev.includes('gifthit')?'gift':ev.includes('half')?'half':S.b.haz.length&&S.b.haz.some(z=>z.t>z.dur*.6)?'haz':ev.includes('kill')?'kill':S.b.mobs.some(m=>m.st==='tell'&&m.t>m.dur*.5)?'tell':ev.includes('bossdie')?'die':S.b.orbs.length?'orb':'';
   if(ev.includes('bossdie')&&!seen.die){seen.die=1;a.run(.25);a.shot(`/root/g/${name}-die.png`)}
   if(want&&!seen[want]){seen[want]=1;const k=({boom:2,gift:4,half:3})[want];if(k)for(let j=0;j<k;j++)a.run(1/30);a.shot(`/root/g/${name}-${want}.png`)}}
  console.log(name,Object.keys(seen).join(),'깊이',a.g.S.depth,'쓰러짐',a.g.S.deaths);
 }process.exit(0)})().catch(e=>{console.log(e);process.exit(1)});
