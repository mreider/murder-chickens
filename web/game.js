/* Murder Chickens arena prototype. Logic is separate from drawing so it can be simulated. */
(function (root) {
'use strict';
var W = 960, H = 720, F = { x0: 12, y0: 60, x1: 948, y1: 678 };
var SKY = 150; /* saucers fly above this line. Hens and aliens stay below it. */

/* Tuning. These numbers carry over to Defold. */
var T = {
  henSpeed: 300, henHit: 6, fireEvery: 0.12, boltSpeed: 1000,
  safeRadius: 270, spawnTime: 0.9, invuln: 2.5, readyTime: 1.8, extraLife: 10000,
  liftSpeed: 40, roam: 0.65, alert: 160,
  pushSlow: 0.4, pushTwo: 0.26, strain: 0.12,
  cowSpeed: 22, cowFlee: 48, cowSense: 120, rideSpeed: 150, mounts: 2,
  topSpeed: 0.8, topLoop: 3, comeBack: 1, pattyStuck: 2.2, muddyTime: 9, maxPatties: 4, rescueCharge: 0.34, lossDrain: 0.34, superTime: 10,
  dizzySlow: 0.35, dizzyTime: 2.2, recover: 1.2, beamReach: 15, scatter: 0.6, bucketTime: 9
};
var KIND = {
  grunt:   { r: 10, hp: 1,   speed: 98,  score: 100,  box: [-15, -22, 15, 14] },
  brute:   { r: 16, hp: 4,   speed: 62,  score: 400,  box: [-24, -28, 24, 20] },
  spitter: { r: 11, hp: 2,   speed: 76,  score: 300,  box: [-22, -27, 24, 18] },
  rooster: { r: 30, hp: 130, speed: 80,  score: 5000, box: [-40, -40, 44, 32] }
};
var SAUCER_BOX = [-36, -20, 36, 18];
var RIDER_BOX = [-18, -36, 14, 0];     /* the alien on a cow's back */
var MOUNT_BOX = [-28, 0, 28, 16];      /* the cow under him: hitting her only spooks her */
var CYBORG_BOX = [-28, -28, 28, 18];
var LOADED_BOX = [-36, -20, 36, 42];   /* a saucer with a pod slung under it */
var BALE = [32, 24];
var SOLID = { fence: [80, 14] };
var SOFT = { mud: [72, 32], corn: [80, 62] };

/* Hay is built from single bales in little formations, on a 32 x 24 grid. */
var SHAPES = {
  wall:  [[0,0],[1,0],[2,0],[3,0]],
  post:  [[0,0],[0,1],[0,2]],
  corner:[[0,0],[0,1],[0,2],[1,2],[2,2]],
  block: [[0,0],[1,0],[0,1],[1,1]],
  stairs:[[0,0],[1,1],[2,2],[3,3]],
  pocket:[[0,0],[0,1],[0,2],[1,2],[2,2],[2,1],[2,0]],            /* open at the top */
  pen:   [[0,0],[1,0],[2,0],[0,1],[2,1],[0,2],[2,2],[0,3],[1,3],[2,3]]   /* closed: shove your way in */
};
/* cap = most aliens on screen. hunters = how many may chase you at once. */
var LEVELS = [
  { cap: 11, wave: 40, hunters: 3, saucers: 1, foes: { grunt: 24 }, hay: ['wall', 'post', 'wall'], obs: {}, animals: ['cow'],
    tip: 'WALK INTO HAY TO SHOVE IT' },
  { cap: 13, wave: 48, hunters: 4, saucers: 1, foes: { grunt: 32 }, hay: ['corner', 'block', 'wall', 'stairs'], obs: { mud: 2 }, animals: ['cow', 'pig'], bucket: true,
    tip: 'HAY STOPS THE BEAM. SO DOES A BUCKET HAT' },
  { cap: 15, wave: 55, hunters: 4, saucers: 1, foes: { grunt: 32, spitter: 6 }, hay: ['pen', 'corner', 'post', 'wall'], obs: { fence: 3, mud: 1 }, animals: ['cow', 'pig', 'sheep'], bucket: true,
    penned: true, tip: 'A COW IS STUCK. SHOVE YOUR WAY IN' },
  { cap: 17, wave: 60, hunters: 5, saucers: 2, foes: { grunt: 34, spitter: 6, brute: 5 }, hay: ['corner', 'block', 'stairs', 'wall'], obs: { corn: 2, fence: 2 }, animals: ['cow', 'pig', 'sheep'], bucket: true,
    tractor: true, tip: 'DODGE THE TRACTOR. HIDE IN CORN' },
  { cap: 10, wave: 50, hunters: 4, saucers: 1, foes: { rooster: 1, grunt: 20 }, hay: ['block', 'block', 'block', 'block'], obs: {}, animals: ['cow', 'sheep'], bucket: true,
    tractor: true, tip: 'BOSS: USE HAY AS COVER' }
];

function rng(seed) {
  var s = seed >>> 0 || 1;
  return function () { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}
function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function level(g) { return g.players[g.cur].level; }
function def(g) { return LEVELS[(level(g) - 1) % LEVELS.length]; }
function loopNo(g) { return Math.floor((level(g) - 1) / LEVELS.length); }
/* Speed, hunters and length stop growing after a few loops, so late levels stay winnable. */
function heat(g) { return Math.min(T.topLoop, loopNo(g)); }
/* Luck that is fixed by the level number: level 7 always deals the same hay, arrivals and saucers. */
function stream(lv, k) { var r = rng((Math.imul(lv, 0x9E3779B1) ^ Math.imul(k, 0x85EBCA6B)) >>> 0); for (var i = 0; i < 12; i++) r(); return r; }
function inBox(px, py, o, box, pad) {
  return px >= o.x + box[0] - pad && px <= o.x + box[2] + pad && py >= o.y + box[1] - pad && py <= o.y + box[3] + pad;
}

function newPlayer() { return { power: 0, icons: [], superT: 0, score: 0, lives: 3, level: 1, nextLife: T.extraLife, out: false, field: null }; }
function newGame(players, seed) {
  var g = { rand: rng(seed || Date.now()), players: [], cur: 0, state: 'ready', timer: T.readyTime, events: [], t: 0 };
  for (var i = 0; i < players; i++) g.players.push(newPlayer());
  startLevel(g);
  return g;
}

/* ---- solids: hay bales and fences ---- */
function solids(g) { return g.L.bales.concat(g.L.obs.filter(function (o) { return SOLID[o.type]; })); }
/* Push a circle out of anything solid. Returns what it hit, or null. */
function unblock(g, o, r) {
  var hit = null, list = solids(g);
  for (var i = 0; i < list.length; i++) {
    var b = list[i], hw = b.w / 2, hh = b.h / 2, nx = clamp(o.x, b.x - hw, b.x + hw), ny = clamp(o.y, b.y - hh, b.y + hh);
    var dx = o.x - nx, dy = o.y - ny, d = Math.hypot(dx, dy);
    if (d >= r - 0.001) continue;
    hit = b;
    if (d > 0.001) { o.x = nx + dx / d * r; o.y = ny + dy / d * r; }
    else if (hw - Math.abs(o.x - b.x) < hh - Math.abs(o.y - b.y)) o.x = o.x < b.x ? b.x - hw - r : b.x + hw + r;
    else o.y = o.y < b.y ? b.y - hh - r : b.y + hh + r;
  }
  return hit;
}
function inSolid(g, p, r) { return !!unblock(g, { x: p.x, y: p.y }, r); }
function inZone(g, o, type) {
  return g.L.obs.some(function (b) { return b.type === type && Math.abs(o.x - b.x) < b.w / 2 && Math.abs(o.y - b.y) < b.h / 2; });
}
function overlap(a, b) { return Math.abs(a.x - b.x) < (a.w + b.w) / 2 - 0.01 && Math.abs(a.y - b.y) < (a.h + b.h) / 2 - 0.01; }

/* Move a bale along one axis, shoving at most one more ahead of it. Returns how far it really went. */
function moveBale(g, b, axis, d, depth) {
  var half = (axis === 'x' ? b.w : b.h) / 2;
  var lo = (axis === 'x' ? F.x0 : SKY) + half, hi = (axis === 'x' ? F.x1 : F.y1) - half;
  var old = b[axis], want = clamp(old + d, lo, hi);
  b[axis] = want;
  var list = solids(g);
  for (var i = 0; i < list.length; i++) {
    var o = list[i];
    if (o === b || !overlap(b, o)) continue;
    var size = axis === 'x' ? (b.w + o.w) / 2 : (b.h + o.h) / 2;
    var contact = o[axis] - Math.sign(d) * size;               /* where b would just touch o */
    if (!o.type && depth < 1) {                                /* another bale: shove it on */
      var moved = moveBale(g, o, axis, b[axis] - contact, depth + 1);
      contact += moved;
    }
    b[axis] = d > 0 ? Math.min(b[axis], contact) : Math.max(b[axis], contact);
  }
  return b[axis] - old;
}

/* Aliens in the way of a shoved bale are carried along, or squashed if there is nowhere to go. */
function squash(g, b) {
  g.L.enemies.forEach(function (e) {
    if (e.hp <= 0 || e.spawn > 0 || e.kind === 'rooster') return;
    var reach = e.r - 1;
    if (Math.abs(e.x - b.x) >= b.w / 2 + reach || Math.abs(e.y - b.y) >= b.h / 2 + reach) return;
    unblock(g, e, e.r);
    var out = e.x < F.x0 + reach || e.x > F.x1 - reach || e.y < SKY + reach || e.y > F.y1 - reach;
    var still = solids(g).some(function (o) { return Math.abs(e.x - o.x) < o.w / 2 + reach - 2 && Math.abs(e.y - o.y) < o.h / 2 + reach - 2; });
    if (out || still) { e.hp = 0; kill(g, e, 2); g.events.push('squash'); }
  });
}

/* Slowest in the beam, then speed creeps back as her head clears. */
function dizzyPace(h) { return h.dizzy > 0 ? 1 - (1 - T.dizzySlow) * Math.min(1, h.dizzy / T.recover) : 1; }

/* The hen walks. Walking straight into hay shoves it, slowly and with effort. */
function moveHen(g, mx, my, dt) {
  var h = g.hen;
  var speed = T.henSpeed * (inZone(g, h, 'mud') ? 0.55 : 1) * dizzyPace(h) * (h.splat > 0 ? 0.55 : 1);
  var touching = false;
  [['x', mx, my, 11, 10], ['y', my, mx, 10, 11]].forEach(function (a) {
    var axis = a[0], v = a[1], side = a[3], other = axis === 'x' ? 'y' : 'x', oside = a[4];
    if (!v) return;
    var step = v * speed * dt;
    if (h.pushing) step *= h.load > 1 ? T.pushTwo : T.pushSlow;
    var lo = axis === 'x' ? F.x0 + 14 : SKY + 14, hi = (axis === 'x' ? F.x1 : F.y1) - 14;
    h[axis] = clamp(h[axis] + step, lo, hi);
    var me = { x: h.x, y: h.y, w: 22, h: 20 };
    solids(g).forEach(function (b) {
      me.x = h.x; me.y = h.y;
      if (!overlap(me, b)) return;
      var reach = (axis === 'x' ? b.w : b.h) / 2 + side, dirn = Math.sign(step);
      if ((b[axis] - h[axis]) * dirn <= 0) return;
      /* clipping just a corner: slide around it instead of shoving */
      var across = (other === 'x' ? b.w : b.h) / 2 + oside, off = h[other] - b[other], depth = across - Math.abs(off);
      if (depth < 7 && !a[2]) { h[other] += Math.sign(off) * Math.min(depth + 0.1, speed * dt); h[axis] -= step; return; }
      var edge = b[axis] - dirn * reach, need = h[axis] - edge;       /* how far into the bale we are */
      if (!b.type) {
        touching = true;
        if (h.strain >= T.strain) {
          h.pushing = true;
          h.load = 1 + g.L.bales.filter(function (o) {
            return o !== b && Math.abs(o[axis] - (b[axis] + dirn * (axis === 'x' ? b.w : b.h))) < 4 && Math.abs(o[other] - b[other]) < (other === 'x' ? b.w : b.h) - 2;
          }).length;
          var max = speed * (h.load > 1 ? T.pushTwo : T.pushSlow) * dt;
          var went = moveBale(g, b, axis, dirn * Math.min(Math.abs(need), max), 0);
          edge += went;
          if (went) squash(g, b);
        }
      }
      h[axis] = dirn > 0 ? Math.min(h[axis], edge) : Math.max(h[axis], edge);
    });
  });
  h.strain = touching ? h.strain + dt : 0;
  if (!touching) { h.pushing = false; h.load = 0; }
}

/* ---- level setup ---- */
function clearOfStart(x, y, w, h) { return !(Math.abs(x - 480) < w / 2 + 70 && Math.abs(y - 414) < h / 2 + 60); }
function areaFree(g, x, y, w, h, gap) {
  return clearOfStart(x, y, w, h) && !g.L.bales.concat(g.L.obs).some(function (o) {
    return Math.abs(x - o.x) < (w + o.w) / 2 + gap && Math.abs(y - o.y) < (h + o.h) / 2 + gap;
  });
}
function placeHay(g, name) {
  var rand = g.L.rnd.lay, cells = SHAPES[name], flip = rand() < 0.5 && name !== 'pocket';
  var cols = Math.max.apply(null, cells.map(function (c) { return c[0]; })) + 1;
  var rows = Math.max.apply(null, cells.map(function (c) { return c[1]; })) + 1;
  var w = cols * BALE[0], h = rows * BALE[1];
  for (var n = 0; n < 80; n++) {
    var x = F.x0 + 60 + rand() * (F.x1 - F.x0 - 120 - w), y = SKY + 50 + rand() * (F.y1 - SKY - 100 - h);
    if (!areaFree(g, x + w / 2, y + h / 2, w, h, 44)) continue;
    cells.forEach(function (c) {
      var cx = flip ? cols - 1 - c[0] : c[0];
      g.L.bales.push({ x: x + cx * BALE[0] + BALE[0] / 2, y: y + c[1] * BALE[1] + BALE[1] / 2, w: BALE[0], h: BALE[1], hp: 10 });
    });
    return { x: x + w / 2, y: y + h / 2 };
  }
  return null;
}
function placeObstacles(g, what) {
  Object.keys(what).forEach(function (type) {
    var size = SOLID[type] || SOFT[type];
    for (var i = 0; i < what[type]; i++) {
      for (var n = 0; n < 60; n++) {
        var x = 80 + g.L.rnd.lay() * 800, y = SKY + 50 + g.L.rnd.lay() * (F.y1 - SKY - 100);
        if (areaFree(g, x, y, size[0], size[1], 30)) { g.L.obs.push({ type: type, x: x, y: y, w: size[0], h: size[1] }); break; }
      }
    }
  });
}

function spawnPoint(g, away, r, rand) {
  var best = null, bd = -1, spots = [];
  rand = rand || g.rand;
  for (var j = 0; j < 40; j++) spots.push({ x: F.x0 + 40 + rand() * (F.x1 - F.x0 - 80), y: SKY + 30 + rand() * (F.y1 - SKY - 60) });
  for (var i = 0; i < spots.length; i++) {
    var p = spots[i];
    if (inSolid(g, p, r + 6)) continue;
    var d = dist(p, away);
    var crowd = g.L.enemies.some(function (e) { return dist(e, p) < e.r + r + 60; });
    if (d >= T.safeRadius && !crowd) return p;
    if (d > bd) { bd = d; best = p; }
  }
  return best || { x: F.x0 + 40, y: SKY + 40 };
}

function addEnemy(g, kind) {
  var k = KIND[kind], rand = g.L.rnd.foe, p = spawnPoint(g, g.hen, k.r, rand);
  g.L.enemies.push({ kind: kind, x: p.x, y: p.y, r: k.r, hp: k.hp, max: k.hp, speed: k.speed * (1 + 0.12 * heat(g)),
    spawn: T.spawnTime, hurt: 0, cool: 1.5 + rand() * 2, wander: rand() * 6.28, charge: 0, dx: 0, dy: 0,
    hunt: 0, flank: rand() * 6.28, goal: null, goalT: 0, detour: 0, stuck: 0, side: rand() < 0.5 ? 1 : -1 });
}
/* Each loop mixes in more of the nastier kinds. */
function pickKind(g) {
  var foes = def(g).foes, more = Math.min(5, loopNo(g)), mix = { grunt: foes.grunt || 0, spitter: (foes.spitter || 0) + 3 * more, brute: (foes.brute || 0) + 2 * more };
  var kinds = Object.keys(mix), n = g.L.rnd.foe() * kinds.reduce(function (t, k) { return t + mix[k]; }, 0);
  return kinds.filter(function (k) { n -= mix[k]; return n < 0; })[0] || 'grunt';
}
/* How many aliens the invasion keeps on screen. It thins out over the last third. */
function crowdNow(L) { return Math.ceil(L.cap * Math.min(1, L.wave / (L.total * 0.33))); }
function addAnimal(g, at) {
  var kinds = def(g).animals, rand = at ? g.rand : g.L.rnd.herd, p = at || spawnPoint(g, g.hen, 18, rand);
  g.L.animals.push({ type: at ? 'cow' : kinds[Math.floor(rand() * kinds.length)], x: p.x, y: p.y, ground: p.y,
    a: rand() * 6.28, state: 'walk', by: null, penned: !!at, calm: 0, spook: 0, hp: 0, cool: 2, muddy: 0, patty: 5 + rand() * 8 });
  return g.L.animals[g.L.animals.length - 1];
}

function centerHen() {
  return { x: 480, y: 414, face: 1, inv: T.invuln, cool: 0, moving: false, shoot: 0, hidden: false, seenX: 480, seenY: 414,
    strain: 0, pushing: false, load: 0, splat: 0, dizzy: 0, bucket: 0 };
}

function startLevel(g) {
  var d = def(g), lv = level(g);
  g.hen = centerHen(); g.bolts = []; g.shots = []; g.fx = [];
  g.L = { rnd: { lay: stream(lv, 1), foe: stream(lv, 2), sky: stream(lv, 3), herd: stream(lv, 4), tractor: stream(lv, 5), hat: stream(lv, 6) },
    patties: [], enemies: [], wave: 0, total: 1, animals: [], bales: [], obs: [], saucers: [], saucerT: [], cap: d.cap, clock: 0, anger: 0, angry: false,
    next: 0, saved: 0, herd: 8, bucket: null, bucketT: 7, tractor: d.tractor ? { wait: 9, warn: 0, on: false, x: 0, y: 0, dir: 1 } : null };
  var pen = null;
  d.hay.forEach(function (name) { var at = placeHay(g, name); if (name === 'pen' && at) pen = at; });
  placeObstacles(g, d.obs);
  /* aliens keep arriving until the invasion runs out */
  g.L.total = g.L.wave = d.wave + heat(g) * 8;
  if (d.foes.rooster) addEnemy(g, 'rooster');
  while (g.L.enemies.length < g.L.cap) addEnemy(g, pickKind(g));
  if (d.penned && pen) addAnimal(g, pen); else addAnimal(g);
  addAnimal(g);
  for (var s = 0; s < d.saucers; s++) g.L.saucerT.push(5 + s * 6);
  g.L.returns = [];          /* taken animals on their way back as cyborgs */
  g.state = 'ready'; g.timer = T.readyTime;
  g.events.push('level');
}

function gunLevel(lv) { return lv >= 5 ? 3 : lv >= 3 ? 2 : 1; }

/* Saving animals charges the meter. A full meter is a short supercharged gun. Losses drain it,
   but the gun you earned by level is never taken away. */
function slots(power) { return power >= 0.999 ? 3 : Math.ceil((power - 0.01) / 0.34); }
/* from = the animal that gave the power: {x, y, type}. The screen shows it flowing into the hen. */
function charge(g, n, from) {
  var P = g.players[g.cur];
  if (P.superT > 0) return;
  var was = slots(P.power);
  P.power = clamp(P.power + n, 0, 1);
  var now = slots(P.power);
  P.icons = P.icons.slice(0, Math.min(was, now));
  while (from && P.icons.length < now) P.icons.push(from.type);
  if (from) { g.fx.push({ type: 'soak', x: from.x, y: from.y, t: 0, slot: Math.max(0, now - 1) }); g.events.push('soak' + Math.max(1, now)); }
  if (P.power >= 0.999) { P.power = 0; P.superT = T.superTime; g.fx.push({ type: 'surge', x: g.hen.x, y: g.hen.y, t: 0 }); g.events.push('power'); }
}

function fire(g, dx, dy) {
  var gun = gunLevel(level(g)), h = g.hen, a = Math.atan2(dy, dx);
  var hot = g.players[g.cur].superT > 0;
  var list = hot ? [[-0.28, 0], [-0.14, 0], [0, 0], [0.14, 0], [0.28, 0]] : gun === 3 ? [[-0.14, 0], [0, 0], [0.14, 0]] : gun === 2 ? [[0, -5], [0, 5]] : [[0, 0]];
  list.forEach(function (s) {
    var b = a + s[0];
    /* in the beam your aim goes wild, worst of all straight up */
    if (h.dizzy > 0) b += (g.rand() - 0.5) * 2 * T.scatter * (dy < 0 ? 1.7 : 1);
    /* bolts start at the hen's middle so nothing close up is ever skipped */
    g.bolts.push({ x: h.x - Math.sin(a) * s[1], y: h.y - 3 + Math.cos(a) * s[1],
      vx: Math.cos(b) * T.boltSpeed, vy: Math.sin(b) * T.boltSpeed, a: b, dead: false, pierce: hot, hit: [] });
  });
  g.events.push('fire');
}

function award(g, n) {
  var P = g.players[g.cur];
  P.score += n;
  if (P.score >= P.nextLife) { P.lives++; P.nextLife += T.extraLife; g.events.push('life'); }
}
function say(g, text, x, y) { g.fx.push({ type: 'text', text: text, x: x, y: y, t: 0 }); }

function hurtHen(g) {
  var P = g.players[g.cur];
  P.lives--; g.events.push('die');
  g.fx.push({ type: 'henDie', x: g.hen.x, y: g.hen.y, t: 0, face: g.hen.face });
  g.state = 'dying'; g.timer = 1.1;
}

/* After a death: hand over to the other player, or respawn with breathing room. */
function afterDeath(g) {
  var P = g.players[g.cur];
  g.bolts = []; g.shots = []; g.fx = [];
  if (P.lives <= 0) P.out = true;
  P.field = P.out ? null : g.L;
  var next = -1;
  for (var i = 1; i <= g.players.length; i++) {
    var j = (g.cur + i) % g.players.length;
    if (!g.players[j].out) { next = j; break; }
  }
  if (next < 0) { g.state = 'over'; g.timer = 8; g.events.push('over'); return; }
  g.cur = next;
  var Q = g.players[g.cur];
  if (!Q.field) { startLevel(g); return; }
  g.L = Q.field;
  g.hen = centerHen();
  g.L.anger = 0; g.L.angry = false; g.L.clock = 0; g.L.next = 0.5;
  if (g.L.tractor) { g.L.tractor.on = false; g.L.tractor.warn = 0; g.L.tractor.wait = 8; }
  g.L.bales = g.L.bales.filter(function (o) { return !(Math.abs(o.x - 480) < 40 && Math.abs(o.y - 414) < 36); });
  g.L.enemies.forEach(function (e) {
    if (dist(e, g.hen) < T.safeRadius) { var p = spawnPoint(g, g.hen, e.r); e.x = p.x; e.y = p.y; }
    e.spawn = T.spawnTime; e.charge = 0; e.hunt = 0;
  });
  g.L.animals.forEach(function (c) {
    if ((c.state === 'ridden' || c.state === 'cyborg') && dist(c, g.hen) < T.safeRadius) { var p = spawnPoint(g, g.hen, 18); c.x = p.x; c.y = p.y; }
  });
  g.state = 'ready'; g.timer = T.readyTime;
}

/* Only a few aliens chase you. The rest roam, so they never arrive as one crowd. */
function isWalker(e) { return e.kind === 'grunt' || e.kind === 'brute'; }
function pickHunters(g) {
  var want = def(g).hunters + Math.min(2, heat(g));
  var have = g.L.enemies.filter(function (e) { return e.hunt > 0 && isWalker(e); }).length;
  if (have >= want || g.rand() > 0.05) return;
  var free = g.L.enemies.filter(function (e) { return e.hunt <= 0 && e.spawn <= 0 && isWalker(e); });
  if (free.length) { var e = free[Math.floor(g.rand() * free.length)]; e.hunt = 4 + g.rand() * 4; e.flank = g.rand() * 6.28; }
}

function moveEnemy(g, e, dt) {
  var h = g.hen, L = g.L;
  var tx = h.hidden ? h.seenX : h.x, ty = h.hidden ? h.seenY : h.y;
  var dx = tx - e.x, dy = ty - e.y, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d;
  var vx = 0, vy = 0, pace = 1;
  var rage = 1 + Math.min(1.2, L.anger * 0.08);
  e.wander += dt * 2.2; e.hunt -= dt;
  function roam() {
    e.goalT -= dt;
    if (!e.goal || e.goalT <= 0 || dist(e, e.goal) < 24) {
      /* some wanderers go cow hunting */
      var prey = e.kind === 'grunt' && g.rand() < 0.3 ? L.animals.filter(function (c) { return c.state === 'walk' && !c.penned; })[0] : null;
      e.goal = prey || { x: F.x0 + 40 + g.rand() * (F.x1 - F.x0 - 80), y: SKY + 30 + g.rand() * (F.y1 - SKY - 60) }; e.goalT = 2 + g.rand() * 3;
    }
    var gx = e.goal.x - e.x, gy = e.goal.y - e.y, gd = Math.hypot(gx, gy) || 1;
    vx = gx / gd; vy = gy / gd; pace = T.roam;
  }
  if (isWalker(e)) {
    if (e.hunt > 0 || L.anger > 0) {
      /* come in from this alien's own side, then close */
      var spread = d < 80 ? 0 : Math.min(160, d * 0.6);
      var ax = tx + Math.cos(e.flank) * spread - e.x, ay = ty + Math.sin(e.flank) * spread - e.y, ad = Math.hypot(ax, ay) || 1;
      vx = ax / ad; vy = ay / ad;
      if (h.hidden && d < 40) { e.hunt = 0; roam(); }
    } else if (!h.hidden && d < T.alert) { vx = -ux - uy * 0.6 * e.side; vy = -uy + ux * 0.6 * e.side; pace = T.roam; e.goal = null; }  /* not its turn: it backs off */
    else { roam(); if (e.goal && dist(e.goal, h) < 220) e.goal = null; }
  } else if (e.kind === 'spitter') {
    if (h.hidden) roam();
    else {
      var s = d > 300 ? 1 : d < 210 ? -1 : 0;
      vx = ux * s - uy * 0.7 * e.side; vy = uy * s + ux * 0.7 * e.side;
      e.cool -= dt;
      if (e.cool <= 0) {
        e.cool = 2.4 + g.rand() * 1.4;
        g.shots.push({ x: e.x, y: e.y, vx: ux * 180, vy: uy * 180, r: 4, dead: false });
        g.events.push('spit');
      }
    }
  } else if (e.kind === 'rooster') {
    e.cool -= dt; rage = 1;
    if (e.charge > 0) {
      e.charge -= dt;
      if (e.charge < 0.7) { vx = e.dx * 6; vy = e.dy * 6; }          /* dash */
      else { e.dx = ux; e.dy = uy; }                                 /* wind up: flashes, stands still */
    } else {
      vx = ux; vy = uy;
      if (e.cool <= 0) {
        e.cool = 3.2;
        if (g.rand() < 0.5) e.charge = 1.5;
        else for (var i = -2; i <= 2; i++) {
          var a = Math.atan2(uy, ux) + i * 0.3;
          g.shots.push({ x: e.x, y: e.y, vx: Math.cos(a) * 170, vy: Math.sin(a) * 170, r: 4, dead: false });
        }
      }
    }
  }
  var m = Math.hypot(vx, vy);
  if (m > 1 && e.kind !== 'rooster') { vx /= m; vy /= m; }
  if (e.detour > 0) { e.detour -= dt; var px = -vy * e.side, py = vx * e.side; vx = px; vy = py; }
  if (e.kind !== 'rooster' && inZone(g, e, 'mud')) pace *= 0.55;
  var sp = Math.min(e.speed * pace * rage, T.henSpeed * T.topSpeed) * dt;
  e.x += vx * sp; e.y += vy * sp;
  var wall = unblock(g, e, e.r);
  if (e.kind === 'rooster') { if (wall && !wall.type) { wall.hp -= 30 * dt; } return; }
  if (wall) {
    e.stuck += dt;
    if (e.detour <= 0) { e.detour = 0.6; if (g.rand() < 0.4) e.side *= -1; }
    /* brutes smash hay. Anyone penned in too long claws a way out. */
    if (!wall.type && (e.kind === 'brute' || e.stuck > 2.5 || L.angry)) wall.hp -= (e.kind === 'brute' ? 9 : 4) * dt;
  } else e.stuck = Math.max(0, e.stuck - dt * 0.4);
}

/* Keep aliens apart so they never merge into a wall you cannot pass. */
function separate(g, dt) {
  var E = g.L.enemies;
  for (var i = 0; i < E.length; i++) for (var j = i + 1; j < E.length; j++) {
    var a = E[i], b = E[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, min = a.r + b.r + 44;
    if (d < min) {
      var push = (min - d) * Math.min(1, dt * 4) * 0.5, px = dx / d * push, py = dy / d * push;
      a.x -= px; a.y -= py; b.x += px; b.y += py;
    }
  }
}

/* ---- the race: saucers beam animals up ---- */
/* Where the beam is cut off by hay, or null. */
function blocker(g, u, c) {
  return g.L.bales.filter(function (b) {
    return Math.abs(b.x - u.x) < b.w / 2 + 10 && b.y > u.y && b.y < c.y + 6;
  })[0] || null;
}
function beamHalf(u, c, y) { return 12 + 22 * clamp((y - u.y) / Math.max(60, c.ground + 14 - u.y), 0, 1); }
function inBeam(g, o) {
  return g.L.saucers.some(function (u) {
    var c = u.target;
    return c && c.state === 'lifted' && o.y > u.y && o.y < c.ground + 24 && Math.abs(o.x - u.x) < beamHalf(u, c, o.y) + T.beamReach;   /* any part of the body counts */
  });
}
function release(u) {
  if (u.target) { u.target.by = null; if (u.target.state === 'lifted') u.target.state = 'falling'; u.target = null; }
}
function updateSaucers(g, dt) {
  var L = g.L;
  L.saucerT = L.saucerT.map(function (t) { return t - dt; });
  L.saucerT = L.saucerT.filter(function (t) {
    if (t > 0) return true;
    var left = L.rnd.sky() < 0.5;
    L.saucers.push({ x: left ? -40 : W + 40, y: 106, hp: 3, hurt: 0, target: null, leaving: false, dir: left ? 1 : -1 });
    g.events.push('saucer');
    return false;
  });
  L.returns.forEach(function (back) { back.t -= dt; });
  L.returns = L.returns.filter(function (back) {
    if (back.t > 0) return true;
    var left = g.rand() < 0.5;
    var drop = clamp(g.hen.x + (g.hen.x < W / 2 ? 1 : -1) * (220 + g.rand() * 150), 80, W - 80);
    L.saucers.push({ x: left ? -40 : W + 40, y: 106, hp: 3, hurt: 0, target: null, leaving: false, dir: left ? 1 : -1, cargo: back.type, drop: drop });
    g.events.push('horn');
    return false;
  });
  L.saucers.forEach(function (u) {
    u.hurt = Math.max(0, u.hurt - dt);
    if (u.leaving) { u.x += u.dir * (u.cargo ? 340 : 240) * dt; return; }
    if (u.cargo) {                                            /* bringing her back, changed */
      u.x += clamp(u.drop - u.x, -320 * dt, 320 * dt);
      if (Math.abs(u.drop - u.x) < 2) {
        var c = addAnimal(g, { x: u.x, y: SKY + 60 + g.rand() * 200 });
        c.type = u.cargo; c.penned = false; c.ground = c.y; c.y = u.y + 30; c.state = 'dropping'; c.hp = 6;
        u.cargo = null; u.leaving = true;
        g.events.push('beam');
      }
      return;
    }
    if (!u.target || L.animals.indexOf(u.target) < 0) {
      u.target = L.animals.filter(function (a) { return a.state === 'walk' && !a.by && !a.penned && !(a.muddy > 0); })
        .sort(function (a, b) { return b.y - a.y; })[0] || null;          /* lowest first: a longer race */
      if (u.target) u.target.by = u;
    }
    if (!u.target) { u.x += u.dir * 90 * dt; if (u.x > W - 60) u.dir = -1; if (u.x < 60) u.dir = 1; return; }
    var a = u.target, gap = a.x - u.x;
    if (a.muddy > 0) { release(u); return; }
    if (a.state !== 'lifted') {
      u.x += clamp(gap, -170 * dt, 170 * dt);
      if (Math.abs(gap) < 4) {
        if (blocker(g, u, a)) { release(u); u.leaving = true; L.saucerT.push(7); }
        else { a.state = 'lifted'; a.ground = a.y; g.events.push('beam'); }
      }
    } else {
      var cut = blocker(g, u, a);
      if (cut) {                                              /* you shoved hay under the beam */
        release(u); u.leaving = true; L.saucerT.push(10);
        award(g, 750); say(g, '750', cut.x, cut.y - 20); g.events.push('clear');
        return;
      }
      a.x = u.x; a.y -= T.liftSpeed * dt;
      if (a.y <= SKY - 8) {
        a.gone = true; u.cargo = a.type; u.leaving = true; u.target = null; L.saucerT.push(9);
        g.events.push('taken'); charge(g, -T.lossDrain);
      }
    }
  });
  L.saucers = L.saucers.filter(function (u) {
    var here = u.x > -60 && u.x < W + 60;
    if (!here && u.cargo && u.hp > 0) L.returns.push({ type: u.cargo, t: T.comeBack });
    return u.hp > 0 && here;
  });
}

/* Walk in a direction, staying in the field and off the hay. */
function step(g, c, vx, vy, speed, dt) {
  c.x = clamp(c.x + vx * speed * dt, F.x0 + 24, F.x1 - 24);
  c.y = clamp(c.y + vy * speed * dt, SKY + 18, F.y1 - 18);
  return unblock(g, c, 14);
}
/* Which way a cow wants to go to get away: from nearby aliens, and from the edges so it is not cornered. */
function fleeFrom(g, c) {
  var vx = 0, vy = 0, near = false;
  var danger = g.L.enemies.filter(function (e) { return e.spawn <= 0; })
    .concat(g.L.animals.filter(function (o) { return o !== c && (o.state === 'ridden' || o.state === 'cyborg'); }));
  danger.forEach(function (e) {
    var d = dist(e, c);
    if (d > T.cowSense || d < 1) return;
    var w = (T.cowSense - d) / T.cowSense; near = true;
    vx += (c.x - e.x) / d * w; vy += (c.y - e.y) / d * w;
  });
  if (!near) return null;
  var edge = 90;
  if (c.x < F.x0 + edge) vx += (F.x0 + edge - c.x) / edge; if (c.x > F.x1 - edge) vx -= (c.x - F.x1 + edge) / edge;
  if (c.y < SKY + edge) vy += (SKY + edge - c.y) / edge; if (c.y > F.y1 - edge) vy -= (c.y - F.y1 + edge) / edge;
  var m = Math.hypot(vx, vy) || 1;
  return { x: vx / m, y: vy / m };
}
/* An alien that reaches a cow climbs on and rides it at you. */
function tryMount(g, c) {
  if (c.penned || c.calm > 0 || c.muddy > 0) return;
  if (g.L.animals.filter(function (o) { return o.state === 'ridden'; }).length >= T.mounts) return;
  for (var i = 0; i < g.L.enemies.length; i++) {
    var e = g.L.enemies[i];
    if (e.kind !== 'grunt' || e.spawn > 0 || e.hp <= 0 || dist(e, c) > e.r + 14) continue;
    g.L.enemies.splice(i, 1);
    if (c.by) release(c.by);
    c.state = 'ridden'; c.spook = 0; g.events.push('mount');
    return;
  }
}

function updateAnimals(g, dt) {
  var L = g.L, h = g.hen;
  L.herd -= dt;
  if (L.herd <= 0) { L.herd = 8; if (L.animals.filter(function (c) { return c.state === 'walk'; }).length < 3) addAnimal(g); }
  L.animals.forEach(function (c) {
    c.muddy = Math.max(0, (c.muddy || 0) - dt);
    c.calm = Math.max(0, c.calm - dt); c.spook = Math.max(0, c.spook - dt);
    var d = dist(c, h) || 1, ux = (h.x - c.x) / d, uy = (h.y - c.y) / d;
    if (c.state === 'walk') {
      var away = fleeFrom(g, c);
      if (away) { c.a = Math.atan2(away.y, away.x); if (step(g, c, away.x, away.y, T.cowFlee, dt)) step(g, c, -away.y, away.x, T.cowFlee, dt); }
      else {
        /* pigs head for the nearest mud to roll in */
        var mud = c.type === 'pig' && !(c.muddy > 0) ? L.obs.filter(function (o) { return o.type === 'mud'; }).sort(function (a, b) { return dist(a, c) - dist(b, c); })[0] : null;
        if (mud) c.a = Math.atan2(mud.y - c.y, mud.x - c.x); else c.a += (g.rand() - 0.5) * dt * 3;
        if (step(g, c, Math.cos(c.a), Math.sin(c.a), c.type === 'pig' ? T.cowSpeed * 1.6 : T.cowSpeed, dt)) c.a += Math.PI * 0.7;
      }
      if (c.type === 'pig' && inZone(g, c, 'mud')) { if (!(c.muddy > 0)) g.events.push('splat'); c.muddy = T.muddyTime; }
      if (c.type === 'cow') {                                    /* cows leave surprises behind */
        c.patty -= dt;
        if (c.patty <= 0) { c.patty = 9 + g.rand() * 8; if (L.patties.length < T.maxPatties) L.patties.push({ x: c.x - Math.cos(c.a) * 26, y: c.y + 8 }); }
      }
      tryMount(g, c);
    } else if (c.state === 'ridden') {
      /* spooked cows bolt sideways and faster for a moment */
      var sx = c.spook > 0 ? -uy : ux, sy = c.spook > 0 ? ux : uy, speed = T.rideSpeed * (c.spook > 0 ? 1.5 : 1);
      c.a = Math.atan2(sy, sx);
      var wall = step(g, c, sx, sy, speed, dt);
      if (wall) { step(g, c, -sy, sx, speed * 0.7, dt); if (!wall.type) wall.hp -= 5 * dt; }
    } else if (c.state === 'cyborg') {
      c.a = Math.atan2(uy, ux);
      var block = step(g, c, ux, uy, 55, dt);
      if (block) { step(g, c, -uy, ux, 55, dt); if (!block.type) block.hp -= 6 * dt; }
      c.cool -= dt;
      if (c.cool <= 0 && g.state === 'play') { c.cool = 2.4; g.shots.push({ x: c.x, y: c.y - 12, vx: ux * 210, vy: uy * 210, r: 4, dead: false }); g.events.push('spit'); }
    } else if (c.state === 'dropping') {
      c.y = Math.min(c.ground, c.y + 260 * dt);
      if (c.y >= c.ground) { c.state = 'cyborg'; c.cool = 1.5; }
    } else if (c.state === 'falling') {
      c.y = Math.min(c.ground, c.y + 240 * dt);
      if (c.y >= c.ground) c.state = 'walk';
    }
    if (c.state !== 'ridden' && c.state !== 'cyborg' && c.state !== 'dropping' && dist(c, h) < 24) {
      L.saved++;
      var pts = 1000 * Math.min(5, L.saved);                                /* each save this level is worth more */
      c.gone = true; award(g, pts); say(g, String(pts), c.x, c.y); g.events.push('moo');
      charge(g, T.rescueCharge, c);
    }
  });
  L.animals = L.animals.filter(function (c) { return !c.gone; });
}

/* Step in a patty: aliens are stuck for a moment, and you slip and slow down. */
function updatePatties(g) {
  var L = g.L, h = g.hen;
  L.patties = L.patties.filter(function (p) {
    if (h.splat <= 0 && Math.hypot(p.x - h.x, p.y - (h.y + 8)) < 14) { h.splat = 1.2; g.events.push('splat'); return false; }
    for (var i = 0; i < L.enemies.length; i++) {
      var e = L.enemies[i];
      if (e.kind !== 'rooster' && e.spawn <= 0 && !(e.held > 0) && Math.hypot(p.x - e.x, p.y - (e.y + 8)) < e.r + 6) { e.held = T.pattyStuck; g.events.push('splat'); return false; }
    }
    return true;
  });
}

/* A tin bucket hat shrugs off the beam. */
function updateBucket(g, dt) {
  var L = g.L, h = g.hen;
  if (!def(g).bucket) return;
  if (L.bucket) {
    L.bucket.t -= dt;
    if (dist(L.bucket, h) < 24) { h.bucket = T.bucketTime; L.bucket = null; g.events.push('life'); }
    else if (L.bucket.t <= 0) L.bucket = null;
  } else {
    L.bucketT -= dt;
    if (L.bucketT <= 0) { var p = spawnPoint(g, h, 16, L.rnd.hat); L.bucket = { x: p.x, y: p.y, t: 9 }; L.bucketT = 16; }
  }
}

function updateTractor(g, dt) {
  var t = g.L.tractor; if (!t) return;
  if (t.on) {
    t.x += t.dir * 340 * dt;
    var under = function (o, r) { return Math.abs(o.x - t.x) < 40 + r && Math.abs(o.y - t.y) < 16 + r; };
    g.L.enemies.forEach(function (e) { if (e.hp > 0 && e.spawn <= 0 && e.kind !== 'rooster' && under(e, e.r * 0.5)) { e.hp = 0; kill(g, e, 0.5); } });
    g.L.bales = g.L.bales.filter(function (o) { return !under(o, 8); });
    if (g.hen.inv <= 0 && under(g.hen, T.henHit)) hurtHen(g);
    if (t.x < -70 || t.x > W + 70) { t.on = false; t.wait = 11 + g.L.rnd.tractor() * 5; }
  } else if (t.warn > 0) {
    t.warn -= dt;
    if (t.warn <= 0) { t.on = true; t.x = t.dir > 0 ? -60 : W + 60; g.events.push('tractor'); }
  } else {
    t.wait -= dt;
    if (t.wait <= 0) { t.warn = 1.4; t.dir = g.L.rnd.tractor() < 0.5 ? 1 : -1; t.y = clamp(g.hen.y + (g.rand() - 0.5) * 100, SKY + 30, F.y1 - 24); g.events.push('horn'); }
  }
}

function kill(g, e, share) {
  if (e.kind === 'rooster') g.L.wave = 0;          /* beating the boss ends the invasion */
  award(g, Math.round(KIND[e.kind].score * share)); g.events.push('boom');
  g.fx.push({ type: e.kind, x: e.x, y: e.y, t: 0 });
}

function updateBolts(g, dt) {
  var L = g.L;
  g.bolts.forEach(function (b) {
    var steps = Math.ceil(T.boltSpeed * dt / 6);          /* small steps: nothing gets tunnelled through */
    for (var step = 0; step < steps && !b.dead; step++) {
      b.x += b.vx * dt / steps; b.y += b.vy * dt / steps;
      if (b.x < F.x0 || b.x > F.x1 || b.y < F.y0 || b.y > F.y1) { b.dead = true; break; }
      for (var n = 0; n < L.animals.length && !b.dead; n++) {
        var c = L.animals[n];
        if (c.state === 'ridden') {
          if (inBox(b.x, b.y, c, RIDER_BOX, 2)) {                 /* rider off: the cow is yours to save */
            b.dead = true; c.state = 'walk'; c.calm = 3; c.spook = 0;
            award(g, 200); say(g, '200', c.x, c.y - 30); g.events.push('boom');
            g.fx.push({ type: 'grunt', x: c.x, y: c.y - 16, t: 0 });
          } else if (inBox(b.x, b.y, c, MOUNT_BOX, 0)) { b.dead = true; c.spook = 0.7; g.events.push('spook'); }
        } else if (c.state === 'cyborg' && inBox(b.x, b.y, c, CYBORG_BOX, 3) && b.hit.indexOf(c) < 0) {
          if (b.pierce) b.hit.push(c); else b.dead = true;
          c.hp--;
          if (c.hp <= 0) {                                        /* armor off: she is herself again */
            c.state = 'walk'; c.calm = 4;
            award(g, 3000); say(g, '3000', c.x, c.y - 30); g.events.push('boom');
            charge(g, T.rescueCharge * 1.5, c);
          }
        }
      }
      /* aliens, anywhere on the body, head and horns included */
      for (var i = 0; i < L.enemies.length; i++) {
        var e = L.enemies[i];
        if (!b.dead && e.hp > 0 && e.spawn <= 0.35 && b.hit.indexOf(e) < 0 && inBox(b.x, b.y, e, KIND[e.kind].box, 3)) {
          if (b.pierce) b.hit.push(e); else b.dead = true;
          e.hp--; e.hurt = 0.1;
          if (e.hp <= 0) kill(g, e, 1);
          else if (e.kind !== 'rooster') { e.x += b.vx * 0.008; e.y += b.vy * 0.008; }
          if (b.dead) break;
        }
      }
      for (var s = 0; s < L.saucers.length && !b.dead; s++) {
        var u = L.saucers[s];
        if (u.hp > 0 && inBox(b.x, b.y, u, u.cargo ? LOADED_BOX : SAUCER_BOX, 3)) {
          b.dead = true; u.hp--; u.hurt = 0.1;
          if (u.cargo && u.hp > 0) say(g, "DON'T SHOOT HER!", u.x, u.y + 70);
          if (u.hp <= 0) {
            award(g, 500); say(g, '500', u.x, u.y); g.events.push('boom');
            g.fx.push({ type: 'scout', x: u.x, y: u.y, t: 0 });
            release(u); L.saucerT.push(10);
            if (u.cargo) {                                     /* she was on board. She is gone and so is your power. */
              u.cargo = null; g.nooo = 1.8;
              g.players[g.cur].power = 0; g.players[g.cur].superT = 0;
              g.events.push('nooo');
            }
          }
        }
      }
      for (var k = 0; k < L.bales.length && !b.dead; k++) {       /* hay soaks up shots, then falls apart */
        var o = L.bales[k];
        if (Math.abs(b.x - o.x) < o.w / 2 && Math.abs(b.y - o.y) < o.h / 2) { b.dead = true; o.hp -= 1; }
      }
    }
  });
  g.bolts = g.bolts.filter(function (b) { return !b.dead; });
}

function levelClear(g) { g.state = 'clear'; g.timer = 2.4; g.shots = []; g.events.push('clear'); }
/* Last alien down with animals still out: they fly to the hen, one after another, then the level ends. */
function roundUp(g) {
  var L = g.L;
  g.state = 'rescue'; g.shots = []; g.bolts = []; L.bucket = null; L.patties = [];
  if (L.tractor) { L.tractor.on = false; L.tractor.warn = 0; }
  L.saucers.forEach(function (u) { u.target = null; u.leaving = true; });
  L.animals.forEach(function (c, i) { c.state = 'flying'; c.by = null; c.wait = 0.25 + i * 0.3; c.fly = 0; c.fromX = c.x; c.fromY = c.y; });
  g.hen.dizzy = 0; g.hen.splat = 0;
}
function updateRoundUp(g, input, dt) {
  var L = g.L, h = g.hen, mx = input.mx, my = input.my, m = Math.hypot(mx, my);
  if (m > 1) { mx /= m; my /= m; }
  h.moving = m > 0.1; h.shoot = 0; g.bolts = [];
  if (Math.abs(mx) > 0.1) h.face = mx > 0 ? 1 : -1;
  moveHen(g, mx, my, dt);
  L.saucers.forEach(function (u) { u.x += u.dir * 340 * dt; });
  L.saucers = L.saucers.filter(function (u) { return u.x > -60 && u.x < W + 60; });
  L.animals.forEach(function (c) {
    if (c.wait > 0) { c.wait -= dt; return; }
    c.fly = Math.min(1, c.fly + dt / 0.55);
    c.x = c.fromX + (h.x - c.fromX) * c.fly;
    c.y = c.fromY + (h.y - c.fromY) * c.fly - Math.sin(c.fly * Math.PI) * 90;     /* in an arc, right over the hay */
    c.a = h.x < c.fromX ? Math.PI : 0;
    if (c.fly >= 1) {
      L.saved++; var pts = 1000 * Math.min(5, L.saved);
      c.gone = true; award(g, pts); say(g, String(pts), h.x, h.y - 20); g.events.push('moo'); charge(g, T.rescueCharge, { x: h.x, y: h.y, type: c.type });
    }
  });
  L.animals = L.animals.filter(function (c) { return !c.gone; });
  if (!L.animals.length) levelClear(g);
}

/* input: { mx, my, fx, fy } each -1, 0 or 1 (or analog) */
function update(g, input, dt) {
  g.t += dt;
  g.fx.forEach(function (f) { f.t += dt; });
  g.fx = g.fx.filter(function (f) { return f.t < (f.type === 'text' ? 1.1 : f.type === 'soak' || f.type === 'surge' ? 0.9 : 0.6); });
  if (g.state === 'over') { g.timer -= dt; return; }
  if (g.state === 'dying') { g.timer -= dt; if (g.timer <= 0) afterDeath(g); return; }
  if (g.state === 'clear') {
    g.timer -= dt;
    if (g.timer <= 0) { g.players[g.cur].level++; startLevel(g); }
    return;
  }
  if (g.state === 'rescue') { updateRoundUp(g, input, dt); return; }
  var h = g.hen, L = g.L;
  var mx = input.mx, my = input.my, m = Math.hypot(mx, my);
  if (m > 1) { mx /= m; my /= m; }
  h.moving = m > 0.1;
  moveHen(g, mx, my, dt);
  if (input.fx) h.face = input.fx > 0 ? 1 : -1; else if (Math.abs(mx) > 0.1) h.face = mx > 0 ? 1 : -1;
  if (g.state === 'ready') {                       /* you may move and look around first */
    g.timer -= dt;
    L.enemies.forEach(function (e) { e.spawn = Math.max(0.35, e.spawn - dt); });
    if (g.timer <= 0) g.state = 'play';
    return;
  }
  h.inv = Math.max(0, h.inv - dt); h.cool -= dt; h.shoot = Math.max(0, h.shoot - dt);
  var P = g.players[g.cur];
  P.superT = Math.max(0, P.superT - dt);
  h.bucket = Math.max(0, h.bucket - dt); h.splat = Math.max(0, h.splat - dt); g.nooo = Math.max(0, (g.nooo || 0) - dt); h.dizzy = Math.max(0, h.dizzy - dt);
  /* the beam makes you dizzy: slow, spinning, aim scattered. It wears off shortly after you get out. */
  if (h.bucket <= 0 && inBeam(g, h)) { if (h.dizzy <= 0) g.events.push('dizzy'); h.dizzy = T.dizzyTime; }
  if ((input.fx || input.fy) && h.cool <= 0) { fire(g, input.fx, input.fy); h.cool = P.superT > 0 ? T.fireEvery * 0.7 : T.fireEvery; h.shoot = 0.15; }
  /* corn hides you until you shoot */
  h.hidden = inZone(g, h, 'corn') && h.shoot <= 0;
  if (!h.hidden) { h.seenX = h.x; h.seenY = h.y; }

  L.clock += dt; L.next -= dt;
  L.wave = Math.max(0, L.wave - dt);
  if (L.wave > 0 && L.enemies.length < crowdNow(L) && L.next <= 0) { addEnemy(g, pickKind(g)); L.next = 0.6; }

  /* Dawdle with the last few (or too long) and they get angry: faster, and all after you. */
  var last = L.wave <= 0 && L.enemies.length <= 3 && !def(g).foes.rooster;
  if (last) L.anger += dt; else if (L.clock > L.total + 30) L.anger += dt * 0.4;
  if (L.anger > 2 && !L.angry) { L.angry = true; g.events.push('angry'); }

  pickHunters(g);
  L.enemies.forEach(function (e) {
    e.hurt = Math.max(0, e.hurt - dt);
    if (e.spawn > 0) { e.spawn -= dt; return; }    /* harmless while appearing */
    if (e.held > 0) { e.held -= dt; return; }
    moveEnemy(g, e, dt);
  });
  separate(g, dt);
  L.enemies.forEach(function (e) {
    e.x = clamp(e.x, F.x0 + e.r, F.x1 - e.r); e.y = clamp(e.y, SKY + e.r, F.y1 - e.r);
    unblock(g, e, e.r);
  });

  updateBolts(g, dt);

  g.shots.forEach(function (s) {
    s.x += s.vx * dt; s.y += s.vy * dt;
    if (s.x < F.x0 || s.x > F.x1 || s.y < SKY || s.y > F.y1 || inSolid(g, s, 3)) s.dead = true;
  });
  g.shots = g.shots.filter(function (s) { return !s.dead; });

  updateSaucers(g, dt);
  updateAnimals(g, dt);
  updateBucket(g, dt);
  updatePatties(g);
  updateTractor(g, dt);
  L.bales = L.bales.filter(function (b) { return b.hp > 0; });
  L.enemies = L.enemies.filter(function (e) { return e.hp > 0; });
  if (g.state !== 'play') return;

  if (h.inv <= 0) {
    var hit = L.enemies.some(function (e) { return e.spawn <= 0 && dist(e, h) < e.r * 0.8 + T.henHit; }) ||
      g.shots.some(function (s) { return dist(s, h) < s.r + T.henHit; }) ||
      L.animals.some(function (c) { return (c.state === 'ridden' || c.state === 'cyborg') && dist(c, h) < 16 + T.henHit; });
    if (hit) { hurtHen(g); return; }
  }
  var hostile = L.returns.length || L.saucers.some(function (u) { return u.cargo && u.hp > 0; }) ||
    L.animals.some(function (c) { return c.state === 'ridden' || c.state === 'cyborg' || c.state === 'dropping'; });
  if (!L.enemies.length && L.wave <= 0 && !hostile) { if (L.animals.length) roundUp(g); else levelClear(g); }
}

var api = { W: W, H: H, F: F, SKY: SKY, T: T, KIND: KIND, LEVELS: LEVELS, newGame: newGame, update: update,
  gunLevel: gunLevel, beamHalf: beamHalf };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.MC = api;
})(this);
