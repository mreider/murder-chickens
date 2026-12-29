const MC = require('../web/game.js'); const assert = require('assert');
const NONE = { mx:0,my:0,fx:0,fy:0 }, dt = 1/60;
function fresh() { const g = MC.newGame(1, 3); g.state='play'; g.hen.inv = 0;
  Object.assign(g.L, { enemies:[], wave:0, returns:[], patties:[], bales:[], obs:[], animals:[], saucers:[], saucerT:[], herd:999 });
  g.L.enemies.push(E(900, 650, 'grunt', 999)); return g; }      // one far away so the level stays open
function E(x,y,kind,spawn) { return { kind, x, y, r: MC.KIND[kind].r, hp: MC.KIND[kind].hp, max: 9, speed:0, spawn: spawn||0, hurt:0, cool:9, wander:0, charge:0, hunt:0, flank:0, goalT:0, detour:0, stuck:0, side:1 }; }
const bale = (x,y) => ({ x, y, w:32, h:24, hp:10 });
const run = (g, input, secs) => { for (let i=0;i<secs*60;i++) MC.update(g, input, dt); };
const ok = n => console.log('ok', n);

// a shot level with the top of the head kills
for (const off of [-22, -15, 0, 13]) {
  const g = fresh(); g.hen.x = 200; g.hen.y = 400; const e = E(400, 397 - off, 'grunt', 0); g.L.enemies.push(e);
  MC.update(g, { mx:0,my:0,fx:1,fy:0 }, dt); run(g, NONE, 0.3); assert(!g.L.enemies.includes(e), 'missed at ' + off);
} ok('head to toe hits');
// point blank
{ const g = fresh(); g.hen.x=300; g.hen.y=400; g.hen.inv=9; const e=E(312,400,'grunt',0); g.L.enemies.push(e); MC.update(g,{mx:0,my:0,fx:1,fy:0},dt); assert(!g.L.enemies.includes(e)); ok('point blank'); }
// pushing is slower than walking
{ const g = fresh(); g.hen.x=200; g.hen.y=400; g.hen.inv=9; g.L.bales=[bale(240,400)];
  run(g,{mx:1,my:0,fx:0,fy:0},1); const moved = g.L.bales[0].x-240; assert(moved>70 && moved<150, 'moved '+moved); assert(Math.abs(g.hen.x - (g.L.bales[0].x-27))<1.5); ok('push one bale, moved '+moved.toFixed(0)); }
// two bales slower, three stuck against wall
{ const g = fresh(); g.hen.x=200; g.hen.y=400; g.hen.inv=9; g.L.bales=[bale(240,400), bale(272,400)];
  run(g,{mx:1,my:0,fx:0,fy:0},1); const m=g.L.bales[1].x-272; assert(m>35&&m<100,'two '+m); assert(g.L.bales[1].x-g.L.bales[0].x>=31.9); ok('push two, moved '+m.toFixed(0)); }
{ const g = fresh(); g.hen.x=200; g.hen.y=400; g.hen.inv=9; g.L.bales=[bale(240,400), bale(272,400), bale(304,400)];
  run(g,{mx:1,my:0,fx:0,fy:0},1); assert(g.L.bales[2].x<305,'three should not move'); ok('three will not budge'); }
// vertical push
{ const g = fresh(); g.hen.x=200; g.hen.y=300; g.hen.inv=9; g.L.bales=[bale(200,340)]; run(g,{mx:0,my:1,fx:0,fy:0},1); assert(g.L.bales[0].y>390); ok('push down'); }
// squash against a second bale that cannot move
{ const g = fresh(); g.hen.x=840; g.hen.y=400; g.hen.inv=9; g.L.bales=[bale(880,400)]; const e=E(922,400,'grunt',0); g.L.enemies.push(e);
  run(g,{mx:1,my:0,fx:0,fy:0},2); assert(!g.L.enemies.includes(e),'not squashed'); ok('squash against the wall'); }
// penned alien claws out in the end
{ const g = fresh(); g.hen.x=100; g.hen.y=600; g.hen.inv=99; const e=E(500,400,'grunt',0); e.speed=98; g.L.enemies.push(e);
  g.L.bales=[bale(468,376),bale(500,376),bale(532,376),bale(468,400),bale(532,400),bale(468,424),bale(500,424),bale(532,424)];
  run(g,NONE,3); assert(Math.abs(e.x-500)<20 && Math.abs(e.y-400)<16,'escaped early '+e.x+','+e.y); run(g,NONE,20); assert(g.L.bales.length<8,'never broke out'); ok('pen holds, then breaks'); }
// beam: dizzy, slow, bucket immune, hay blocks
function beamed() { const g=fresh(); const c={type:'cow',x:500,y:500,ground:500,a:0,state:'walk',by:null}; g.L.animals=[c];
  g.L.saucers=[{x:500,y:106,hp:3,hurt:0,target:null,leaving:false,dir:1}]; g.hen.x=100; g.hen.y=200; g.hen.inv=99; run(g,NONE,0.5); assert(c.state==='lifted'); return [g,c]; }
{ const [g] = beamed(); g.hen.x=500; g.hen.y=300; run(g,NONE,0.1); assert(g.hen.dizzy>0); const x=g.hen.x; run(g,{mx:1,my:0,fx:0,fy:0},0.1); assert(g.hen.x-x<20); ok('beam makes you dizzy and slow');
  run(g,{mx:1,my:0,fx:0,fy:0},2.6); assert(g.hen.dizzy===0); ok('dizziness wears off'); }
{ const [g] = beamed(); g.hen.bucket=9; g.hen.x=500; g.hen.y=300; run(g,NONE,0.1); assert(g.hen.dizzy===0); ok('bucket hat blocks it'); }
{ const [g,c] = beamed(); g.L.bales=[bale(505,300)]; run(g,NONE,1.5); assert(c.state==='walk' && Math.abs(c.y-500)<30, c.state+c.y); assert(g.players[0].score===750); ok('hay cuts the beam'); }
// shoot the saucer diagonally from outside the beam
{ const [g,c] = beamed(); g.hen.x=500-200; g.hen.y=309; for(let i=0;i<60;i++) MC.update(g,{mx:0,my:0,fx:1,fy:-1},dt); assert(!g.L.saucers.some(u=>u.hp>0&&u.target===c)); assert(c.state!=='lifted'); ok('diagonal shot frees the cow'); }

// cows back away, slowly
{ const g=fresh(); g.hen.x=100; g.hen.y=600; g.hen.inv=99; const c={type:'cow',x:500,y:400,ground:400,a:0,state:'walk',calm:9,spook:0}; g.L.animals=[c]; g.L.enemies.push(E(440,400,'grunt',0)); run(g,NONE,1); assert(c.x>525&&c.x<560,'flee '+c.x); ok('cow backs away'); }
// alien mounts, rider can be shot off with a level shot
function rider(){ const g=fresh(); g.hen.x=200; g.hen.y=400; g.hen.inv=99; const c={type:'cow',x:500,y:400,ground:400,a:0,state:'walk',calm:0,spook:0}; g.L.animals=[c]; g.L.enemies.push(E(510,400,'grunt',0)); MC.update(g,NONE,dt); assert(c.state==='ridden'); return [g,c]; }
{ const [g,c]=rider(); const n=g.L.enemies.length; for(let i=0;i<40&&c.state==='ridden';i++) MC.update(g,{mx:0,my:0,fx:1,fy:0},dt); assert(c.state==='walk'); assert(g.L.enemies.length===n); ok('rider shot off'); }
{ const [g,c]=rider(); g.hen.inv=0; run(g,NONE,3); assert(g.state==='dying'||g.players[0].lives<3); ok('rider runs you down'); }
// taken: drain, saucer leaves loaded, comes back and drops a cyborg
function taken(){ const g=fresh(); g.hen.x=100; g.hen.y=600; g.hen.inv=99; g.players[0].power=0.68; g.L.animals=[{type:'pig',x:500,y:200,ground:200,a:0,state:'walk',calm:9,spook:0}];
  const u={x:500,y:106,hp:3,hurt:0,target:null,leaving:false,dir:1}; g.L.saucers=[u]; g.L.wave=30; g.L.total=40; for(let i=0;i<300&&!u.cargo;i++) MC.update(g,NONE,dt); assert(u.cargo==='pig'); return [g,u]; }
{ const [g]=taken(); assert(Math.abs(g.players[0].power-0.34)<0.01); let secs=0; while(!g.L.animals.some(a=>a.state==='cyborg')&&secs<20){ g.hen.inv=99; run(g,NONE,0.5); secs+=0.5; } assert(secs<9,'slow '+secs); ok('cyborg back in '+secs+'s'); 
  const c=g.L.animals.find(a=>a.state==='cyborg'); g.L.enemies=[]; g.L.wave=0; g.L.bales=[]; g.L.obs=[]; g.L.saucers=[]; g.L.saucerT=[]; c.x=600; c.y=400; g.hen.x=300; const s=g.players[0].score;
  for(let i=0;i<90&&c.state==='cyborg';i++){ g.hen.y=c.y; MC.update(g,{mx:0,my:0,fx:1,fy:0},dt);} assert(c.state==='walk'||c.state==='flying'); assert(g.players[0].score-s===3000); ok('armor off pays 3000'); }
{ const [g,u]=taken(); g.players[0].power=0.68; g.L.bales=[]; for(let i=0;i<60&&u.hp>0;i++){ g.hen.inv=9; g.hen.y=300; g.hen.x=Math.max(14,Math.min(946,u.x+24)); MC.update(g,{mx:0,my:0,fx:0,fy:-1},dt);} assert(u.hp<=0,'hp '+u.hp); assert(g.nooo>1); assert(g.players[0].power===0); assert(!g.L.animals.some(a=>a.type==='pig')); run(g,NONE,3); assert(!g.L.animals.some(a=>a.type==='pig')); ok('NOOOO: she is lost and so is power'); }
// patties and muddy pigs
{ const g=fresh(); g.hen.x=100; g.hen.y=600; g.hen.inv=99; const e=E(500,400,'grunt',0); e.speed=98; g.L.enemies.push(e); g.L.patties=[{x:500,y:408}]; MC.update(g,NONE,dt); const x=e.x,y=e.y; run(g,NONE,1.5); assert(Math.hypot(e.x-x,e.y-y)<3&&!g.L.patties.length); ok('alien stuck in patty'); }
{ const g=fresh(); g.hen.x=300; g.hen.y=400; g.hen.inv=99; g.L.patties=[{x:300,y:408}]; MC.update(g,NONE,dt); assert(g.hen.splat>0); const x=g.hen.x; run(g,{mx:1,my:0,fx:0,fy:0},0.5); assert(g.hen.x-x<90); ok('hen slips'); }
{ const g=fresh(); g.hen.x=100; g.hen.y=600; g.hen.inv=99; g.L.obs=[{type:'mud',x:600,y:400,w:72,h:32}]; const p={type:'pig',x:450,y:400,ground:400,a:3,state:'walk',calm:0,spook:0,muddy:0}; g.L.animals=[p]; for(let i=0;i<600&&!(p.muddy>0);i++) MC.update(g,NONE,dt); assert(p.muddy>0); g.L.saucers=[{x:p.x,y:106,hp:3,hurt:0,target:null,leaving:false,dir:1}]; run(g,NONE,2); assert(p.state==='walk'); ok('muddy pig cannot be beamed'); }
// three rescues light the super gun
{ const g=fresh(); g.hen.x=300; g.hen.y=400; g.hen.inv=99; for(let i=0;i<3;i++){ g.L.animals=[{type:'cow',x:300,y:400,ground:400,a:0,state:'walk',calm:9,spook:0}]; MC.update(g,NONE,dt);} assert(g.players[0].superT>9);
  MC.update(g,{mx:0,my:0,fx:1,fy:0},dt); assert(g.bolts.length===5); ok('super gun'); run(g,NONE,10.2); assert(g.players[0].superT===0); ok('super wears off'); }

// same level, same deal, whatever the game
{ const shot=(seed,lv)=>{ const g=MC.newGame(1,seed); g.players[0].level=lv; g.state='clear'; g.timer=0.001; g.players[0].level=lv-1; run(g,NONE,0.02); return JSON.stringify([g.L.bales,g.L.obs,g.L.enemies.map(e=>[e.kind,e.x|0,e.y|0]),g.L.animals.map(a=>[a.type,a.x|0,a.y|0])]); };
  for(const lv of [2,3,7,14]) assert(shot(1,lv)===shot(999,lv),'level '+lv); assert(shot(1,2)!==shot(1,7)); ok('fixed layouts'); }
// nothing outruns 80% of the hen, however late and angry
{ const g=fresh(); g.players[0].level=96; g.hen.x=100; g.hen.y=400; g.hen.inv=999; const e=E(800,400,'grunt',0); e.speed=400; e.hunt=99; g.L.enemies=[e]; g.L.anger=99; let top=0; for(let i=0;i<60;i++){ const x=e.x,y=e.y; MC.update(g,NONE,dt); top=Math.max(top,Math.hypot(e.x-x,e.y-y)/dt);} assert(top<=241,'top '+top); ok('speed limit '+top.toFixed(0)); }
// hay never walls off part of the field (inside of a pen or pocket aside)
{ let worst=1, at=0; for(let lv=1;lv<=60;lv++){ const g=MC.newGame(1,5); g.state='clear'; g.players[0].level=lv-1; g.timer=0.001; run(g,NONE,0.02);
    const solid=g.L.bales.concat(g.L.obs.filter(o=>o.type==='fence')), S=8, free=(x,y)=>x>=26&&x<=934&&y>=164&&y<=664&&!solid.some(b=>Math.abs(x-b.x)<b.w/2+11&&Math.abs(y-b.y)<b.h/2+10);
    let total=0; for(let x=32;x<=928;x+=S) for(let y=168;y<=656;y+=S) if(free(x,y)) total++;
    const seen=new Set(['480,416']), q=[[480,416]]; while(q.length){ const [x,y]=q.pop(); for(const [a,b] of [[S,0],[-S,0],[0,S],[0,-S]]){ const nx=x+a,ny=y+b,k=nx+','+ny; if(!seen.has(k)&&nx>=32&&nx<=928&&ny>=168&&ny<=656&&free(nx,ny)){seen.add(k);q.push([nx,ny]);} } }
    if(seen.size/total<worst){worst=seen.size/total;at=lv;} } console.log('least open level',at,(worst*100).toFixed(1)+'%'); assert(worst>0.95); ok('no sealed areas'); }

// the level waits for the animals, which fly over
{ const g=fresh(); g.L.enemies=[]; g.hen.x=200; g.hen.y=400; g.L.animals=['cow','pig','sheep'].map((type,i)=>({type,x:700,y:250+i*150,ground:250+i*150,a:0,state:'walk',calm:9,spook:0,patty:99})); g.L.animals[0].penned=true;
  MC.update(g,NONE,dt); assert(g.state==='rescue',g.state); run(g,NONE,0.5); assert(g.state==='rescue'); let secs=0.5; while(g.state==='rescue'&&secs<5){ run(g,NONE,0.1); secs+=0.1; } assert(g.state==='clear'&&!g.L.animals.length); assert(g.players[0].score===6000, g.players[0].score); ok('round-up in '+secs.toFixed(1)+'s'); }
{ const g=fresh(); g.L.enemies=[]; MC.update(g,NONE,dt); assert(g.state==='clear'); ok('no animals, ends at once'); }
