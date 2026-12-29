/* Chicken Bucks: a parody "market". The price is made up from the clock, so the page and the API
   always agree and nothing needs to be stored. There is no blockchain, no money and nothing to buy. */
(function (root) {
'use strict';
var MIN = 60000, HOUR = 60 * MIN, WEEK = 7 * 24 * HOUR;
var NOTICE = 'Chicken Bucks are a game joke. They are not on any blockchain and have no money value. Anyone selling you one is a fox.';

function hash(n) { var x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
function noise(t, step) { var i = Math.floor(t / step), f = t / step - i; f = f * f * (3 - 2 * f); return hash(i + step % 9973) * (1 - f) + hash(i + 1 + step % 9973) * f - 0.5; }
/* every Friday at 17:00 UTC, on schedule, as promised in the roadmap */
function sinceRug(t) { var first = Date.UTC(2026, 0, 2, 17); return ((t - first) % WEEK + WEEK) % WEEK; }
function price(t) {
  var p = 0.0042 * Math.exp(noise(t, 3 * 24 * HOUR) * 1.1 + noise(t, 7 * HOUR) * 0.55 + noise(t, 47 * MIN) * 0.25 + noise(t, 6 * MIN) * 0.09);
  var r = sinceRug(t);
  if (r < 9 * HOUR) p *= 0.08 + 0.92 * Math.pow(r / (9 * HOUR), 1.6);
  return Math.round(p * 1e7) / 1e7;
}
function history(now, hours) {
  var h = Math.max(1, Math.min(168, hours || 24)), step = Math.max(5, Math.round(h * 60 / 288)) * MIN, out = [];
  for (var t = Math.floor(now / step) * step - h * HOUR; t <= now; t += step) out.push([new Date(t).toISOString(), price(t)]);
  return out;
}
var NEWS = [
  "I bought one Chicken Buck. Now I have one.",
  "I wrote my wallet code on an egg. Then I had breakfast.",
  "Someone stole my wallet. Now we both have nothing.",
  "I diversified. Now I have two kinds of nothing.",
  "I mined for three days. It turned out to be a regular hole.",
  "A fox offered to watch my Bucks. He hasn't blinked.",
  "I kept my savings in a hen. She crossed the road.",
  "I tried to cash out. The cashier was a goat. He ate the receipt.",
  "The price is 0.004 eggs. Nobody can make change.",
  "I asked a cow about the market. She was taken mid-sentence.",
  "I sold at the top. It was a very short table.",
  "My Bucks are in cold storage. Next to the eggs. I keep mixing them up.",
  "I bought the dip. It was guacamole.",
  "I have a chicken that lays money. Unfortunately, he's a rooster."];
function headlines(now, n) {
  var out = [], h = Math.floor(now / HOUR), used = {};
  for (var k = 0; out.length < n && k < 60; k++) { var i = Math.floor(hash(h - k) * NEWS.length); if (!used[i]) { used[i] = 1; out.push(NEWS[i]); } }
  return out;
}
function quote(now) {
  var p = price(now), was = price(now - 24 * HOUR);
  return { name: 'Chicken Bucks', parody: true, blockchain: null, money_value: 0, unit: 'eggs', price_eggs: p,
    change_24h_pct: Math.round((p / was - 1) * 1000) / 10, next_rug_pull: new Date(now - sinceRug(now) + WEEK).toISOString(),
    as_of: new Date(now).toISOString(), notice: NOTICE };
}
var api = { price: price, history: history, headlines: headlines, quote: quote, NOTICE: NOTICE };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Bucks = api;
})(this);
