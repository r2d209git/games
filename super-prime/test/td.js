const R=require('/root/tac/rules.js'),Q=require('/root/tac/duel.js');
const S=(lv)=>({lv,br:{smash:1,dash:1,read:lv>8?1:0,crystal:1},trust:1,cores:0,gifts:[],items:{bandage:0},gear:{weapon:'bar',plus:2,body:'jacket',charm:'',maru:'bag',owned:[]}});
for(const lv of[6,8,10])for(const sk of[0,.5,.8,1]){let w=0,T=0,n=300,aw=0;for(let i=0;i<n;i++){const d=new Q.Duel(S(lv),{rnd:R.rng(i+3)});let g=0;while(!d.over&&g++<80)Q.bot(d,sk);if(d.over==='win'){w++;T+=d.round}if(d.asked)aw++}console.log('레벨',lv,'판단력',sk,'승률',(w/n).toFixed(2),'턴',(T/Math.max(1,w)).toFixed(1),'각성',aw/n)}
