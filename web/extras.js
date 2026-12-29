/* What Chicken Bucks buy. Looks only: nothing here changes speed, aim, hitboxes or what you can see. */
(function (root) {
'use strict';
function px(cx, x, y, w, h, c) { cx.fillStyle = c; cx.fillRect(Math.round(x), Math.round(y), w, h); }

/* x, y is the hen's anchor; f is 1 facing right, -1 facing left */
function hat(cx, id, x, y, f) {
  cx.save(); cx.translate(Math.round(x), Math.round(y)); cx.scale(f, 1);
  if (id === 'crown') { px(cx, 3, -26, 13, 5, '#ffd23f'); [3, 8, 13].forEach(function (i) { px(cx, i, -30, 3, 4, '#ffd23f'); }); px(cx, 8, -25, 3, 2, '#ff2b3f'); }
  else if (id === 'cowboy') { px(cx, -1, -22, 21, 3, '#9a5728'); px(cx, 4, -30, 11, 8, '#9a5728'); px(cx, 4, -24, 11, 2, '#4a2412'); px(cx, -2, -23, 3, 2, '#c8823f'); px(cx, 19, -23, 3, 2, '#c8823f'); }
  else if (id === 'shades') { px(cx, 7, -15, 8, 5, '#0a0814'); px(cx, 16, -15, 4, 4, '#0a0814'); px(cx, 1, -14, 6, 1, '#0a0814'); px(cx, 8, -14, 2, 2, '#7df9ff'); }
  else if (id === 'mustache') { px(cx, 13, -9, 9, 3, '#3a2010'); px(cx, 11, -8, 3, 4, '#3a2010'); px(cx, 21, -8, 3, 4, '#3a2010'); }
  cx.restore();
}

/* one laser bolt, pointing along +x */
function bolt(cx, id, t, i) {
  if (id === 'rainbow') { var c = 'hsl(' + ((t * 600 + i * 40) % 360) + ',100%,60%)'; px(cx, -10, -2, 13, 4, c); px(cx, -5, -1, 9, 2, '#fff'); }
  else if (id === 'confetti') { px(cx, -4, -2, 7, 4, '#fff'); ['#ff3b6b', '#ffd23f', '#5cff8f', '#7df9ff'].forEach(function (c, k) { px(cx, -7 - k * 3, Math.sin(t * 30 + i + k * 2) * 4 - 1, 3, 3, c); }); }
  else if (id === 'forks') { px(cx, -10, -1, 10, 2, '#e2e8f6'); px(cx, 0, -4, 2, 8, '#e2e8f6'); [-4, -1, 2].forEach(function (o) { px(cx, 2, o, 5, 2, '#e2e8f6'); }); }
  else { px(cx, -10, -2, 13, 4, '#ff3b6b'); px(cx, -5, -1, 9, 2, '#fff'); }
}

/* the delivery goose: mail cap, parcel, no hurry */
function goose(cx, x, y, t) {
  var s = Math.floor(t * 6) % 2;
  cx.save(); cx.translate(Math.round(x), Math.round(y + s));
  px(cx, -5 - s * 3, 9, 3, 6, '#eaa316'); px(cx, 3 + s * 3, 9, 3, 6, '#eaa316'); px(cx, -5 - s * 3, 14, 7, 2, '#eaa316'); px(cx, 3 + s * 3, 14, 7, 2, '#eaa316');
  px(cx, -14, -4, 26, 14, '#cfd5ea'); px(cx, -11, -7, 20, 3, '#eef1fb'); px(cx, -19, -6, 6, 7, '#cfd5ea'); px(cx, -10, 0, 15, 5, '#9ea6c9');
  px(cx, 7, -18, 6, 15, '#eef1fb'); px(cx, 7, -24, 11, 8, '#eef1fb'); px(cx, 14, -22, 2, 2, '#0a0814'); px(cx, 18, -20, 8, 3, '#eaa316');
  px(cx, 7, -28, 11, 4, '#2c5cc0'); px(cx, 16, -25, 6, 2, '#1d3484'); px(cx, 11, -27, 3, 2, '#ffd23f');
  px(cx, -12, -18, 15, 12, '#9a5728'); px(cx, -12, -13, 15, 2, '#ffd23f'); px(cx, -6, -18, 2, 12, '#ffd23f');
  cx.restore();
}

/* a cow that watches. That is all it does. */
function judge(cx, img, x, y, t) {
  if (!img || !img.width) return;
  var blink = (t % 5) > 4.8;
  cx.save(); cx.translate(x, y); cx.drawImage(img, 0, 0, 56, 44, -22, -17, 45, 35);
  var look = Math.floor(t / 7) % 3 === 2 ? 2 : 0;          /* now and then, a second look */
  px(cx, -19 + look, -8, 7, 2, '#120c1c'); px(cx, -9 + look, -9, 7, 2, '#120c1c'); if (blink) px(cx, -16, -5, 11, 2, '#eef1fb');
  cx.restore();
}
root.Extras = { hat: hat, bolt: bolt, goose: goose, judge: judge };
})(this);
