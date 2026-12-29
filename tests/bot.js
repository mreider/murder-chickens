// Simulated player: flees the nearest threats, shoots the nearest enemy in one of 8 directions.
// It reacts with a delay to stand in for a human of ordinary skill.
const MC = require('../web/game.js');
const DIRS = []; for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) DIRS.push([x, y]);
function decide(g) {
  const h = g.hen, F = MC.F;
  const L = g.L;
  const threats = L.enemies.filter(e => e.spawn <= 0.3).map(e => ({ x: e.x, y: e.y, r: e.r, vx: 0, vy: 0 }))
    .concat(g.shots.map(s => ({ x: s.x, y: s.y, r: 6, vx: s.vx, vy: s.vy })));
  if (L.tractor && (L.tractor.on || L.tractor.warn > 0)) for (let x = 20; x < 640; x += 40) if (!L.tractor.on || Math.abs(x - L.tractor.x) < 120) threats.push({ x, y: L.tractor.y, r: 26, vx: 0, vy: 0 });
  let best = [0, 0], bs = 1e18;
  for (const [mx, my] of DIRS) {
    const n = Math.hypot(mx, my) || 1;
    const px = Math.max(F.x0 + 14, Math.min(F.x1 - 14, h.x + mx / n * 60)), py = Math.max(MC.SKY + 14, Math.min(F.y1 - 14, h.y + my / n * 60));
    let s = 0;
    for (const t of threats) { const d = Math.max(4, Math.hypot(px - t.x - t.vx * 0.35, py - t.y - t.vy * 0.35) - t.r); if (d < 150) s += 3000 / (d * d); }
    const wall = Math.min(px - F.x0, F.x1 - px, py - MC.SKY, F.y1 - py); s += 900 / (wall * wall);
    s += Math.hypot(px - 320, py - 278) * 0.0004;
    for (const o of L.obs) if ((o.type === 'hay' || o.type === 'fence') && Math.abs(px - o.x) < o.w / 2 + 12 && Math.abs(py - o.y) < o.h / 2 + 12) s += 0.4;
    if (s < bs) { bs = s; best = [mx, my]; }
  }
  let target = null, td = 1e9;
  for (const e of L.enemies) { const d = Math.hypot(e.x - h.x, e.y - h.y); if (d < td) { td = d; target = e; } }
  if (bs < 0.6 && L.saucers.length && td > 150) target = L.saucers[0];
  let fx = 0, fy = 0;
  if (target) {
    const a = Math.atan2(target.y - h.y, target.x - h.x), q = Math.round(a / (Math.PI / 4)) * Math.PI / 4;
    fx = Math.round(Math.cos(q)); fy = Math.round(Math.sin(q));
    // sidestep to line up the shot when nothing is close
    if (bs < 0.5) { const ex = target.x - h.x, ey = target.y - h.y;
      if (Math.abs(ex) > Math.abs(ey)) best = [0, Math.abs(ey) > 6 ? Math.sign(ey) : 0]; else best = [Math.abs(ex) > 6 ? Math.sign(ex) : 0, 0]; }
  }
  if (bs < 0.3 && L.animals.length && td > 120) { const c = L.animals[0]; best = [Math.abs(c.x - h.x) > 6 ? Math.sign(c.x - h.x) : 0, Math.abs(c.y - h.y) > 6 ? Math.sign(c.y - h.y) : 0]; }
  return { mx: best[0], my: best[1], fx, fy };
}
function run(seed) {
  const g = MC.newGame(1, seed); const dt = 1 / 60;
  const stats = { deaths: [0, 0, 0, 0, 0], time: [0, 0, 0, 0, 0], reached: 1 };
  let input = { mx: 0, my: 0, fx: 0, fy: 0 };
  for (let i = 0; i < 60 * 600; i++) {
    const P = g.players[0]; if (g.state === 'over' || P.level > 5) break;
    if (i % 14 === 0) input = decide(g);         // about 230 ms reaction
    const lives = P.lives, lvl = P.level;
    MC.update(g, input, dt); g.events.length = 0;
    if (P.lives < lives) stats.deaths[lvl - 1]++;
    if (g.state === 'play') stats.time[lvl - 1] += dt;
    stats.reached = P.level; stats.saved = Math.max(stats.saved || 0, g.L.saved);
  }
  return stats;
}
const N = 60, sum = { d: [0, 0, 0, 0, 0], t: [0, 0, 0, 0, 0], n: [0, 0, 0, 0, 0] };
for (let s = 1; s <= N; s++) {
  const r = run(s * 7919);
  for (let l = 0; l < 5; l++) if (r.reached > l) { sum.n[l]++; sum.d[l] += r.deaths[l]; sum.t[l] += r.time[l]; }
}
for (let l = 0; l < 5; l++) console.log(`level ${l + 1}: reached ${sum.n[l]}/${N}, deaths per run ${(sum.d[l] / (sum.n[l] || 1)).toFixed(2)}, seconds ${(sum.t[l] / (sum.n[l] || 1)).toFixed(1)}`);
