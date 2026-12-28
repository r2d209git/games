const boot=require('./harness'),C=require('/root/game/core.js');
const mk=o=>({'superprime.save':JSON.stringify(Object.assign(C.fresh(Date.UTC(2026,11,26,3)),{lv:22,str:26,agi:16,vit:26,sen:14,wil:10,totalExp:1e6,cores:320,gifts:['web','cut'],gift:'cut',pts:3},o))});
(async()=>{const w=390,h=594;const a=await boot({w,h,storage:mk({depth:18,best:18})});const r=C.rng(3);a.run(1.2);a.shot('/root/g/u0.png');a.html('/root/g/u0.html','file:///root/g/u0.png');
for(let i=0;i<150;i++){C.bot(a.g.B,.6,r);a.run(1/30)}a.shot('/root/g/u1.png');a.html('/root/g/u1.html','file:///root/g/u1.png');
a.$('open').click();a.html('/root/g/u2.html','file:///root/g/u1.png');a.$('close').click();a.$('gear').click();a.html('/root/g/u3.html','file:///root/g/u1.png');
const b=await boot({w,h,storage:mk({depth:30,best:30})});for(let i=0;i<900&&!(b.g.B.haz.length);i++){C.bot(b.g.B,.6,r);b.run(1/30)}b.run(.3);b.shot('/root/g/u4.png');b.html('/root/g/u4.html','file:///root/g/u4.png');
const d=await boot({w,h,storage:mk({depth:15,best:15})});for(let i=0;i<900&&!(d.g.scene.cine>0);i++){C.bot(d.g.B,.6,r);d.run(1/30)}d.run(.9);d.shot('/root/g/u5.png');d.html('/root/g/u5.html','file:///root/g/u5.png');process.exit(0)})().catch(e=>{console.log(e);process.exit(1)})
