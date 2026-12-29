const MC = require('../web/game.js'); let fails=0;
for (let s=1;s<=40;s++){ const g=MC.newGame(2,s); if(s%2) g.players.forEach(p=>p.level=1+s%5); let seq='';
  let last=-1; for(let i=0;i<60*900 && g.state!=='over';i++){ const h=g.hen; h.inv=Math.min(h.inv,0.5);
    MC.update(g,{mx:Math.sin(i/40),my:Math.cos(i/55),fx:(i/90|0)%3-1,fy:(i/130|0)%3-1},1/60);
    if(g.cur!==last){seq+=g.cur;last=g.cur}
    const all=[g.hen,...g.L.enemies,...g.L.bales,...g.L.animals]; if(all.some(o=>!isFinite(o.x)||!isFinite(o.y))) throw new Error('nan '+s); }
  if(g.state!=='over'||!g.players.every(p=>p.out)) fails++;
  if(s<3) console.log(seq, g.state); }
console.log('unfinished',fails);
