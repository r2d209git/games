const boot=require('./ht');process.on('unhandledRejection',e=>{console.log('오류',e.stack.split('\n').slice(0,4).join(' | '));process.exit(1)});
(async()=>{const a=await boot({seed:7});const P=n=>a.page(n);await a.run(.3);P('t0');a.click('[data-a=start]');await a.run(.6);P('t1');
let n=0;while(a.g.mode==='story'&&n++<40){const q=a.W.document.querySelector('#story [data-a=next]:last-of-type')||a.W.document.querySelector('.log');if(n===9)P('t2');if(n===5)P('t2b');a.g.A.next();await a.run(.4)}
console.log('이야기',n,a.g.mode);await a.until(()=>a.g.mode==='field'&&!a.g.busy);await a.run(.3);P('t3');process.exit(0)})()
