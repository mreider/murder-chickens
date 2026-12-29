/* Cutscenes: the opening story and the between-level gags.
   Uses cx, IMG, text, plate, sprite and beep from the page. All art and tunes are original. */
(function (root) {
'use strict';

['house', 'house_day', 'barn', 'coop', 'farmer', 'hero', 'cloud_white', 'cloud_dark'].forEach(function (n) { IMG[n] = new Image(); IMG[n].src = n + '.png'; });

var cur = null;
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
function lerp(a, b, t) { return a + (b - a) * t; }
function flick(t, rate) { return Math.floor(t * rate) % 2; }

/* draw frame `fr`, row `row` of a sheet with its bottom middle at x, y */
function art(name, x, y, scale, opts) {
  var o = opts || {}, im = IMG[name]; if (!im || !im.width) return;
  var w = o.w || im.width, h = o.h || im.height;
  cx.save(); cx.translate(Math.round(x), Math.round(y)); if (o.flip) cx.scale(-1, 1);
  if (o.alpha !== undefined) cx.globalAlpha = o.alpha;
  cx.drawImage(im, (o.fr || 0) * w, (o.row || 0) * h, w, h, -w * scale / 2, -h * scale, w * scale, h * scale);
  cx.restore();
}
/* the animated sprite sheets have rows: idle, walk, attack, hurt, die, spawn */
function hen(name, x, y, scale, t, row, flip) { art(name, x, y, scale, { w: 72, h: 60, row: row === undefined ? 1 : row, fr: Math.floor(t * 12) % 4, flip: flip }); }
function grunt(x, y, scale, t, flip) { art('grunt', x, y, scale, { w: 64, h: 60, row: 1, fr: Math.floor(t * 10) % 4, flip: flip }); }
function cow(x, y, scale, t, flip) { art('cow', x, y, scale, { w: 56, h: 44, fr: Math.floor(t * 6) % 4, flip: flip }); }
function saucer(x, y, scale, t) { art('scout', x, y, scale, { w: 96, h: 60, row: 0, fr: Math.floor(t * 10) % 4 }); }

function rect(x, y, w, h, c) { cx.fillStyle = c; cx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
function bands(colors, y0, y1) { var h = (y1 - y0) / colors.length; colors.forEach(function (c, i) { rect(0, y0 + i * h, 960, h + 1, c); }); }
function disc(x, y, r, c) { cx.fillStyle = c; cx.beginPath(); cx.arc(x, y, r, 0, 7); cx.fill(); }
function hillShape(base, amp, freq, phase, color) {
  cx.fillStyle = color; cx.beginPath(); cx.moveTo(0, 720);
  for (var x = 0; x <= 960; x += 8) cx.lineTo(x, Math.round(base + Math.sin(x * freq + phase) * amp));
  cx.lineTo(960, 720); cx.fill();
}
function starfield(n, h) { for (var i = 0; i < n; i++) rect((i * 317) % 958, (i * 181) % h, 2, 2, ['#8c86c8', '#ffffff', '#5d5a99'][i % 3]); }

/* the farm, used by the first scenes. night runs from 0 (morning) to 1 */
function farm(t, night) {
  if (night < 0.5) { bands(['#3f8fe0', '#5aa8ea', '#7ec8f0', '#a8dcf8', '#d8f2ff'], 0, 540); disc(820, 110, 46, '#ffd23f'); disc(806, 98, 16, '#fff2b0'); }
  else { bands(['#07051a', '#171040', '#2a1a55', '#3a1f66', '#7a3a78'], 0, 540); starfield(90, 300); }
  if (night > 0 && night < 1) rect(0, 0, 960, 540, 'rgba(20,8,40,' + (night < 0.5 ? night * 1.2 : (1 - night) * 0.8) + ')');
  hillShape(440, 22, 0.008, 1.0, night < 0.5 ? '#4a8a7a' : '#1a2f4a');
  hillShape(500, 30, 0.006, 3.6, night < 0.5 ? '#5cbc5c' : '#1f5f40');
  art(night < 0.3 ? 'house_day' : 'house', 260, 516, 3);
  for (var i = 0; i < 6; i++) {                               /* chimney smoke */
    var k = (t * 0.35 + i / 6) % 1;
    disc(338 + k * 90 + Math.sin(k * 7 + i) * 8, 300 - k * 190, 10 + k * 24, 'rgba(240,244,255,' + (0.75 * (1 - k)) + ')');
  }
  art('barn', 650, 520, 3);
  for (var f = 0; f < 9; f++) { rect(30 + f * 22, 500, 8, 40, '#e8d8a8'); } rect(30, 508, 184, 6, '#c8b078'); rect(30, 524, 184, 6, '#c8b078');
  hillShape(610, 10, 0.012, 0.4, night < 0.5 ? '#3c9a48' : '#17442e');
}

/* ---------- the opening ---------- */
var INTRO = [
  { len: 5, title: 'A PEACEFUL MORNING', line: 'ONE QUIET EVENING...',
    draw: function (t) {
      farm(t, 0);
      for (var i = 0; i < 3; i++) art('cloud_white', ((i * 370 + t * 14) % 1100) - 60, 90 + (i % 2) * 70, 2);
      cow(480 + Math.sin(t * 0.6) * 20, 640, 2, t * 0.4); cow(790, 610, 2, t * 0.4, true);
    } },
  { len: 5, title: 'THE CLOUDS COME', line: '',
    draw: function (t) {
      farm(t, ease(t / 3.5));
      art('cloud_dark', lerp(-300, 250, ease(t / 4)), 170, 4); art('cloud_dark', lerp(1300, 700, ease(t / 4)), 130, 5);
      art('cloud_dark', lerp(-500, 560, ease(t / 4.6)), 230, 3);
      if (t > 3.6 && t < 3.72) rect(0, 0, 960, 720, 'rgba(220,230,255,.8)');
      cow(480, 640, 2, 0); cow(790, 610, 2, 0, true);
    } },
  { len: 6, title: 'NOT THE COWS!', line: 'THEY CAME FOR THE COWS.',
    draw: function (t) {
      farm(t, 1);
      var sx = lerp(1100, 500, ease(t / 1.8)), sy = 250 + Math.sin(t * 3) * 8;
      if (t > 1.8) {
        cx.fillStyle = 'rgba(125,249,255,' + (0.2 + 0.1 * flick(t, 10)) + ')';
        cx.beginPath(); cx.moveTo(sx - 30, sy - 30); cx.lineTo(sx + 30, sy - 30); cx.lineTo(sx + 110, 650); cx.lineTo(sx - 110, 650); cx.fill();
      }
      var up = ease((t - 2.3) / 3.4), up2 = ease((t - 3) / 2.9);
      cow(sx - 10 + Math.sin(t * 8) * 6 * up, lerp(640, sy + 20, up), 2 * (1 - up * 0.5), t * 2);
      cow(lerp(790, sx + 30, ease((t - 2.2) / 1)), lerp(620, sy + 40, up2), 2 * (1 - up2 * 0.5), t * 2, true);
      saucer(sx, sy, 3, t);
    } },
  { len: 6, title: 'RAID THE COOP', line: 'THE FARMER HAS A PLAN.',
    draw: function (t) {
      bands(['#0b0824', '#1a1040', '#241650', '#4a2a66'], 0, 520); starfield(70, 300);
      hillShape(540, 14, 0.008, 2.0, '#1f5f40'); hillShape(630, 8, 0.012, 0.4, '#17442e');
      art('coop', 660, 580, 4); art('barn', 90, 570, 4);
      var x = t < 2.4 ? lerp(60, 530, ease(t / 2.4)) : lerp(530, 120, ease((t - 3) / 2.8));
      var back = t >= 3;
      art('farmer', x, 620 - (flick(t, 9) ? 6 : 0), 4, { flip: back });
      if (t > 2.4) for (var i = 0; i < 3; i++) {                /* hens tumble out and follow */
        var hx = t < 3 ? lerp(640, 560 + i * 45, (t - 2.4) / 0.6) : x + 100 + i * 80;
        hen('rookie', hx, 630 - Math.abs(Math.sin(t * 9 + i)) * 22, 1.6, t + i * 0.1, 0, back);
      }
    } },
  { len: 6, title: 'THE SECRET LAB', line: 'UNDER THE BARN...',
    draw: function (t) {
      bands(['#0b0824', '#1a1040'], 0, 200); art('barn', 480, 200, 2.6);
      rect(0, 200, 960, 26, '#7a4a24'); for (var p = 0; p < 960; p += 64) rect(p, 200, 3, 26, '#3a2010');
      bands(['#041518', '#082a30', '#0c3c42', '#10505a'], 226, 720);
      var open = ease(t / 1);                                    /* the hatch and the ladder */
      rect(150, 200, 90, 26, '#05060a'); cx.save(); cx.translate(150, 200); cx.rotate(-open * 1.9); rect(0, -6, 90, 12, '#9a6030'); cx.restore();
      rect(168, 226, 6, 390, '#8a5a2c'); rect(216, 226, 6, 390, '#8a5a2c'); for (var r = 250; r < 610; r += 34) rect(168, r, 54, 6, '#8a5a2c');
      rect(0, 616, 960, 104, '#05171a');
      [['#5cff8f', 300], ['#7df9ff', 800]].forEach(function (s, i) {    /* computers */
        rect(s[1] - 50, 330, 100, 76, '#59658c'); rect(s[1] - 40, 340, 80, 52, '#06121a');
        for (var j = 0; j < 4; j++) rect(s[1] - 32, 348 + j * 11, 16 + ((Math.floor(t * 6) * (j + 3 + i)) % 44), 4, s[0]);
      });
      rect(380, 500, 260, 22, '#8796bd'); rect(396, 522, 16, 94, '#49557c'); rect(608, 522, 16, 94, '#49557c');
      art('farmer', t < 1.6 ? 195 : lerp(195, 700, ease((t - 1.6) / 1)), t < 1.6 ? lerp(230, 616, t / 1.6) : 616, 5, { flip: t > 2.6 });
      if (t > 1.8) hen('rookie', 500, 508, 3, 0, 0);
      if (t > 3) {                                               /* the arm lowers a chip into her head */
        var y = lerp(250, 368, ease((t - 3) / 1.6)), cxp = 545;
        rect(cxp - 3, 226, 6, y - 246, '#8796bd'); rect(cxp - 16, y - 24, 32, 8, '#8796bd'); rect(cxp - 16, y - 18, 6, 14, '#8796bd'); rect(cxp + 10, y - 18, 6, 14, '#8796bd');
        rect(cxp - 10, y - 14, 20, 16, '#1f9a5a'); for (var k = 0; k < 3; k++) { rect(cxp - 14, y - 12 + k * 5, 4, 2, '#ffd23f'); rect(cxp + 10, y - 12 + k * 5, 4, 2, '#ffd23f'); }
        if (t > 4.6) for (var n = 0; n < 14; n++) { var a = n * 0.45 + t * 9, d = 14 + ((t * 120 + n * 23) % 46); rect(cxp + Math.cos(a) * d, y + Math.sin(a) * d * 0.7, 5, 5, n % 2 ? '#fff' : '#ffd23f'); }
      }
    } },
  { len: 6, title: 'MURDERCHICKENS', big: true, line: '',
    draw: function (t) {
      var fired = t > 3.4, shake = fired && t < 4.2 ? (flick(t, 30) ? 5 : -5) : 0;
      bands(['#12041c', '#24082c', '#3a0d38', '#52123c'], 0, 720);
      cx.save(); cx.translate(350, 390);                                  /* slow sunburst behind her */
      for (var r = 0; r < 14; r++) {
        var a = r * Math.PI / 7 + t * 0.12;
        cx.fillStyle = 'rgba(255,190,60,' + (fired ? 0.16 : 0.08) + ')';
        cx.beginPath(); cx.moveTo(0, 0); cx.lineTo(Math.cos(a) * 1100, Math.sin(a) * 1100); cx.lineTo(Math.cos(a + 0.2) * 1100, Math.sin(a + 0.2) * 1100); cx.fill();
      }
      cx.restore();
      var S = 4, x = lerp(-700, 20, ease(t / 1.1)) + shake, y = 160;       /* she slides in, filling the screen */
      if (IMG.hero && IMG.hero.width) cx.drawImage(IMG.hero, x, y, 170 * S, 140 * S);
      var ex = x + 81 * S, ey = y + 46 * S, mx = x + 163 * S, my = y + 99 * S;   /* eye and muzzle, as drawn */
      if (t > 1.6) {                                              /* the eye powers on */
        var p = t < 2 ? (t - 1.6) / 0.4 : 1;
        disc(ex, ey, 44 * p, 'rgba(255,40,60,.22)'); disc(ex, ey, 24 * p, 'rgba(255,60,70,.45)');
        if (t < 2.5) { rect(ex - 130 * p, ey - 2, 260 * p, 4, '#ff8a9a'); rect(ex - 2, ey - 60 * p, 4, 120 * p, '#ff8a9a'); }
      }
      if (t > 2.3 && !fired) {                                    /* the cannon charges */
        var c = (t - 2.3) / 1.1;
        for (var n = 0; n < 16; n++) { var an = n * 0.393 + t * 4, d = 90 * (1 - ((t * 2 + n * 0.13) % 1)); rect(mx + Math.cos(an) * d, my + Math.sin(an) * d, 6, 6, n % 2 ? '#fff' : '#7df9ff'); }
        disc(mx, my, 10 + 26 * c, 'rgba(125,249,255,.7)'); disc(mx, my, 4 + 14 * c, '#fff');
      }
      if (fired) {                                                /* one big beam, straight out of the barrel */
        var h = 30 + Math.sin(t * 40) * 5, len = Math.min(980, (t - 3.4) * 3600);
        [[2.0, 'rgba(34,188,208,.3)'], [1.35, 'rgba(125,249,255,.65)'], [0.8, '#c8fdff'], [0.4, '#ffffff']].forEach(function (l) {
          rect(mx, my - h * l[0], len, h * 2 * l[0], l[1]); disc(mx, my, h * l[0] * 1.5, l[1]);
        });
        if (t < 3.52) rect(0, 0, 960, 720, 'rgba(255,255,255,.7)');
      }
    } }
];

/* ---------- cutscene lasers: short glowing bolts that leave the muzzle and burst on what they hit ---------- */
var TAU = 6.2832;
function glow(x, y, r, rgb, a) {
  var g = cx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, 'rgba(255,255,255,' + a + ')'); g.addColorStop(0.35, 'rgba(' + rgb + ',' + a * 0.8 + ')'); g.addColorStop(1, 'rgba(' + rgb + ',0)');
  cx.fillStyle = g; cx.beginPath(); cx.arc(x, y, r, 0, TAU); cx.fill();
}
function capsule(x0, y0, x1, y1, w, color) { cx.strokeStyle = color; cx.lineWidth = w; cx.lineCap = 'round'; cx.beginPath(); cx.moveTo(x0, y0); cx.lineTo(x1, y1); cx.stroke(); }
/* a stream from muzzle (x0,y0) to (x1,y1), firing since `since` seconds ago */
function bolts(x0, y0, x1, y1, since, rgb) {
  if (since < 0) return;
  var dx = x1 - x0, dy = y1 - y0, D = Math.hypot(dx, dy), ux = dx / D, uy = dy / D, speed = 1300, every = 0.2, len = 74;
  cx.save(); cx.globalCompositeOperation = 'lighter';
  for (var k = 0; k * every <= since; k++) {
    var head = (since - k * every) * speed;
    if (head - len > D) continue;
    var a = Math.max(0, head - len), b = Math.min(D, head);
    var ax = x0 + ux * a, ay = y0 + uy * a, bx = x0 + ux * b, by = y0 + uy * b;
    capsule(ax, ay, bx, by, 18, 'rgba(' + rgb + ',.22)'); capsule(ax, ay, bx, by, 10, 'rgba(' + rgb + ',.8)'); capsule(ax + ux * (b - a) * 0.3, ay + uy * (b - a) * 0.3, bx, by, 4, '#fff');
    if (head > D) glow(x1 + ((k * 17) % 13) - 6, y1 + ((k * 29) % 15) - 7, 34 * (1 - (head - D) / len) + 6, rgb, 0.9);
  }
  var f = 1 - (since % every) / every;                       /* muzzle flash on each shot */
  if (f > 0.55) glow(x0, y0, 12 + 20 * f, rgb, f);
  cx.restore();
}

/* ---------- between levels ---------- */
function stage(t) {
  rect(0, 0, 960, 720, '#000'); starfield(60, 250);
  rect(0, 500, 960, 4, '#655aa0'); for (var x = 0; x < 960; x += 40) rect((x - t * 0) , 512, 20, 4, '#24164e');
}
var GAGS = {
  twin: { len: 8, title: 'UPGRADE TIME', draw: function (t) {
    stage(t);
    if (t < 3.4) {                                          /* she runs away */
      var x = lerp(1040, -200, t / 3.4);
      hen('rookie', x, 500, 2, t, 1, true); grunt(x + 190, 500, 2.2, t, true);
    } else if (t > 4) {                                     /* and comes back bigger */
      var k = (t - 4) / 3.6, hx = lerp(-520, 860, k);
      grunt(hx + 380, 500 - Math.abs(Math.sin(t * 10)) * 14, 2.2, t * 1.6);
      hen('twin', hx, 500, 4, t, k > 0.35 ? 2 : 1);
      if (t > 5.4) { bolts(hx + 82, 420, hx + 355, 424, t - 5.4, '255,59,107'); bolts(hx + 82, 450, hx + 355, 448, t - 5.5, '255,59,107'); }
    }
  } },
  spread: { len: 8, title: 'THIGH DAY', draw: function (t) {
    stage(t);
    if (t < 4.2) {
      var lift = Math.abs(Math.sin(t * 2.6));
      hen('rookie', 480, 500, 4, 0, 0);
      var by = 270 - lift * 80; art('hay', 420, by + 90, 4, { w: 34, h: 30 }); art('hay', 540, by + 90, 4, { w: 34, h: 30 }); rect(400, by + 26, 200, 10, '#8796bd');
      for (var i = 0; i < 3; i++) rect(370 - i * 16 - (t * 60) % 20, 330 + i * 30, 6, 10, '#7df9ff');
    } else {
      var shot = t > 5.6;
      hen('spread', 220, 500, 4, t, shot ? 2 : 0);
      [[296, 388, 720, 290], [310, 432, 790, 436], [296, 472, 690, 486]].forEach(function (l, i) {   /* muzzle x, y, target x, y */
        var gx = l[2], gy = l[3] + (i === 0 ? 55 : i === 1 ? 50 : 14) - (i === 0 ? Math.abs(Math.sin(t * 5)) * 6 : 0), dead = 6.2 + i * 0.12;
        if (t < dead) grunt(gx, gy, 2, t, true);
        else art('grunt', gx, gy, 2, { w: 64, h: 60, row: 4, fr: clamp(Math.floor((t - dead) * 10), 0, 7) });
        if (t < 7.1) bolts(l[0], l[1], l[2], l[3], t - 5.6, '255,59,107');
      });
    }
  } },
  rooster: { len: 8, title: 'THE ROOSTER', draw: function (t) {
    stage(t);
    var down = t > 1.5;
    art('rooster', 330, 500, 3, { w: 104, h: 88, row: down && t < 3 ? 3 : 0, fr: down && t < 3 ? 0 : Math.floor(t * 6) % 4 });
    if (t > 1.5 && t < 4) {                                  /* the alien chip pops out */
      var k = (t - 1.5) / 2.5, x = 380 + k * 240, y = 270 - Math.sin(k * 3.14) * 170 + k * 210;
      rect(x - 3, y - 3, 58, 44, '#e8fff0'); rect(x, y, 52, 38, '#1f9a5a'); rect(x + 16, y + 11, 20, 16, '#ff2b3f');
      for (var p = 0; p < 4; p++) { rect(x - 11, y + 4 + p * 9, 8, 4, '#ffd23f'); rect(x + 55, y + 4 + p * 9, 8, 4, '#ffd23f'); }
    }
    if (t > 3.2) { hen('spread', 660, 500, 3, 0, 0, true); }
    if (t > 4) { disc(470, 260, 12, '#ff5a7a'); disc(492, 260, 12, '#ff5a7a'); cx.fillStyle = '#ff5a7a'; cx.beginPath(); cx.moveTo(459, 265); cx.lineTo(503, 265); cx.lineTo(481, 292); cx.fill(); }
    if (t > 5.2) {                                           /* something much bigger is coming */
      var sy = lerp(-100, 370, ease((t - 5.2) / 2));
      cx.fillStyle = 'rgba(255,40,70,' + (0.1 + 0.12 * flick(t, 6)) + ')'; cx.fillRect(0, 0, 960, 500);
      saucer(700, sy, 5, t);
    }
  } }
};

/* ---------- music and sound ---------- */
function note(freq, dur, type, vol, to) { beep(freq, to || freq * 0.995, dur, type, vol); }
function score(list, step, type, vol, start) {
  return list.map(function (f, i) { return f ? { t: start + i * step, f: f, d: step * 0.9, type: type, v: vol } : null; }).filter(Boolean);
}
var BANJO = [392, 494, 587, 494, 392, 587, 784, 587, 440, 523, 659, 523, 392, 494, 587, 784];
function introNotes() {
  var n = [];
  n = n.concat(score(BANJO.concat(BANJO.slice(0, 4)), 0.24, 'triangle', 0.07, 0.2));                                  /* morning banjo */
  n = n.concat(score([392, 466, 587, 440, 370, 440, 330, 0, 294, 277], 0.45, 'triangle', 0.06, 5));                   /* bends sour */
  [55, 55, 58, 55, 52].forEach(function (f, i) { n.push({ t: 5 + i * 1.2, f: f * 2, d: 1.5, type: 'sawtooth', v: 0.045 }); });   /* drone */
  for (var i = 0; i < 9; i++) n.push({ t: 10 + i * 0.66, f: i % 2 ? 880 : 620, to: i % 2 ? 610 : 910, d: 0.66, type: 'sine', v: 0.07 });   /* theremin */
  n.push({ t: 12.9, f: 190, to: 120, d: 0.8, type: 'sawtooth', v: 0.09 });                                             /* moo */
  for (var d = 0; d < 24; d++) {                                                                                       /* drums */
    n.push({ t: 16 + d * 0.25, f: d % 4 === 0 ? 120 : d % 4 === 2 ? 240 : 900, to: 40, d: d % 2 ? 0.04 : 0.14, type: d % 2 ? 'square' : 'triangle', v: d % 2 ? 0.02 : 0.11 });
  }
  n = n.concat(score([196, 196, 233, 196, 262, 233, 196, 175], 0.6, 'square', 0.035, 16.2));
  for (var b = 0; b < 16; b++) n.push({ t: 22 + b * 0.3, f: [1320, 988, 1760, 1175][b % 4], d: 0.07, type: 'square', v: 0.018 });   /* computers */
  n.push({ t: 26.6, f: 90, to: 1600, d: 1.2, type: 'sawtooth', v: 0.06 });
  n = n.concat(score([330, 392, 494, 659], 0.25, 'square', 0.06, 30));
  n.push({ t: 31.4, f: 1800, to: 120, d: 0.7, type: 'sawtooth', v: 0.09 });
  return n.concat(score([523, 0, 523, 659, 784, 1047], 0.18, 'square', 0.06, 32.4));
}
function gagNotes() {
  var tune = [523, 659, 784, 659, 587, 698, 880, 698, 523, 659, 784, 1047, 988, 784, 587, 0];
  return score(tune.concat(tune), 0.22, 'square', 0.035, 0.2).concat(score([131, 196, 147, 196, 131, 196, 165, 196, 131, 196, 147, 196, 131, 196, 98, 0], 0.44, 'triangle', 0.08, 0.2));
}

/* ---------- running a cutscene ---------- */
function start(kind, caption) {
  var scenes = kind === 'intro' ? INTRO : [GAGS[kind]];
  cur = { kind: kind, scenes: scenes, t: 0, total: scenes.reduce(function (a, s) { return a + s.len; }, 0),
    notes: (kind === 'intro' ? introNotes() : gagNotes()).sort(function (a, b) { return a.t - b.t; }), next: 0, caption: caption || '' };
}
function update(dt) {
  cur.t += dt;
  while (cur.next < cur.notes.length && cur.notes[cur.next].t <= cur.t) { var n = cur.notes[cur.next++]; note(n.f, n.d, n.type, n.v, n.to); }
  return cur.t >= cur.total;
}
function draw() {
  var t = cur.t, i = 0;
  while (i < cur.scenes.length - 1 && t >= cur.scenes[i].len) { t -= cur.scenes[i].len; i++; }
  var s = cur.scenes[i];
  cx.save(); s.draw(t); cx.restore();
  if (cur.kind === 'intro') { if (s.line) plate([[s.line, 480, 40, 21, '#fff']], 14); else if (s.big) plate([[s.title, 480, 40, 36, '#ffd23f']], 16); }
  else plate([[s.title, 480, 60, 33, '#ffd23f']].concat(cur.caption ? [[cur.caption, 480, 115, 18, '#5cff8f']] : []), 16);
  if (cur.t > 1) text(cur.kind === 'intro' ? 'PRESS ANY KEY TO SKIP' : 'ENTER TO SKIP', 944, 696, 10, '#8c86c8', 'right');
  var fade = Math.max(1 - t / 0.35, (t - (s.len - 0.35)) / 0.35);       /* fade between scenes */
  if (fade > 0) rect(0, 0, 960, 720, 'rgba(0,0,0,' + clamp(fade, 0, 1) + ')');
}

root.Story = {
  start: start, update: update, draw: draw,
  /* may this key or button end it yet? Gags need Enter or Space so play keys do not skip them. */
  canSkip: function (code) { return cur.kind === 'intro' ? cur.t > 0.6 : cur.t > 1 && (code === 'Enter' || code === 'Space' || code === 'pad'); },
  /* which gag follows this level, if any */
  after: function (level) { return { 2: 'twin', 4: 'spread', 0: 'rooster' }[level % 5] || null; },
  seek: function (t) { cur.t = t; while (cur.next < cur.notes.length && cur.notes[cur.next].t <= t) cur.next++; }
};
})(this);
