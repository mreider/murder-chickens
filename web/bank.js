/* Chicken Bucks bank. A game currency with no money value: no buying, no cashing out.
   The same rules run on the server (a Cloudflare Durable Object) and, for practice, in the browser.
   `store` needs async get(key) and put(key, value). */
(function (root) {
'use strict';

var ITEMS = {
  crown:    { name: 'Tiny crown',        kind: 'hat',   price: 40 },
  cowboy:   { name: 'Cowboy hat',        kind: 'hat',   price: 25 },
  shades:   { name: 'Sunglasses',        kind: 'hat',   price: 15 },
  mustache: { name: 'Mustache',          kind: 'hat',   price: 10 },
  rainbow:  { name: 'Rainbow lasers',    kind: 'paint', price: 30 },
  confetti: { name: 'Confetti lasers',   kind: 'paint', price: 30 },
  forks:    { name: 'Flying forks',      kind: 'paint', price: 60 },
  judge:    { name: 'Judging cow',       kind: 'cow',   price: 500 }
};
var NOTES = ['For the cows', 'Nice hen', 'You owe me', 'Do not spend it on a hat', 'No reason', 'Sorry about the goose'];
var LIMITS = { perMinute: 60, walletsPerIpPerDay: 3, walletsPerDay: 500, sendsPerMinute: 10, sendsPerDay: 100,
  earnPerDay: 200, secondsBetweenEarns: 30, maxSend: 10000, inbox: 5, ledger: 100 };

function random(n, alphabet) {
  var b = new Uint8Array(n); root.crypto.getRandomValues(b);
  return Array.from(b, function (v) { return alphabet[v % alphabet.length]; }).join('');
}
async function sha(s) {
  var d = await root.crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return Array.from(new Uint8Array(d), function (v) { return v.toString(16).padStart(2, '0'); }).join('');
}
function fail(status, error) { return { status: status, body: { error: error } }; }
function ok(body) { return { status: 200, body: body }; }
function view(w) { return { code: w.code, balance: w.balance, items: w.items }; }

function Bank(store, clock) {
  var now = clock || Date.now, hits = new Map(), line = Promise.resolve();

  function day() { return Math.floor(now() / 864e5); }
  function busy(who, max) {                              /* sliding one-minute window, kept in memory */
    var t = now(), list = (hits.get(who) || []).filter(function (x) { return t - x < 6e4; });
    if (list.length >= max) { hits.set(who, list); return true; }
    list.push(t); hits.set(who, list);
    if (hits.size > 5000) hits.clear();
    return false;
  }
  function fresh(w) { if (w.day !== day()) { w.day = day(); w.earnedToday = 0; w.sentToday = 0; } return w; }
  async function load(code) { var w = typeof code === 'string' && /^HEN-[A-Z0-9]{6}-EGGS$/.test(code) ? await store.get('w:' + code) : null; return w ? fresh(w) : null; }
  function save(w) { return store.put('w:' + w.code, w); }
  async function record(entry) {
    var list = (await store.get('ledger')) || [];
    entry.at = new Date(now()).toISOString(); list.unshift(entry);
    await store.put('ledger', list.slice(0, LIMITS.ledger));
  }
  async function rank(w) {
    var list = ((await store.get('rich')) || []).filter(function (r) { return r.code !== w.code; });
    list.push({ code: w.code, balance: w.balance });
    list.sort(function (a, b) { return b.balance - a.balance; });
    await store.put('rich', list.slice(0, 10));
  }
  async function auth(token) {
    var p = String(token || '').split('.'), w = await load(p[0]);
    return w && p[1] && (await sha(p[1])) === w.hash ? w : null;
  }

  async function route(method, path, body, ip, token) {
    body = body || {};
    if (busy('ip:' + ip, LIMITS.perMinute)) return fail(429, 'Too many requests. Wait a minute.');
    if (method === 'GET' && path === '/api/ledger') return ok({ entries: (await store.get('ledger')) || [], rich: (await store.get('rich')) || [] });
    var m = path.match(/^\/api\/wallet\/([A-Z0-9-]+)$/);
    if (method === 'GET' && m) { var found = await load(m[1]); return found ? ok(view(found)) : fail(404, 'No such wallet.'); }

    if (method === 'POST' && path === '/api/wallet') {
      var ipKey = 'new:' + day() + ':' + (await sha('ip' + ip)).slice(0, 16), allKey = 'new:' + day();
      var mine = (await store.get(ipKey)) || 0, all = (await store.get(allKey)) || 0;
      if (mine >= LIMITS.walletsPerIpPerDay || all >= LIMITS.walletsPerDay) return fail(429, 'No more new wallets today.');
      var code; do { code = 'HEN-' + random(6, 'ABCDEFGHJKMNPQRSTUVWXYZ23456789') + '-EGGS'; } while (await store.get('w:' + code));
      var secret = random(32, 'abcdefghijklmnopqrstuvwxyz0123456789');
      var w = fresh({ code: code, hash: await sha(secret), balance: 0, earned: 0, items: [], inbox: [], lastEarn: 0, ids: [] });
      await store.put(ipKey, mine + 1); await store.put(allKey, all + 1); await save(w);
      return ok({ code: code, token: code + '.' + secret, balance: 0, items: [] });
    }

    var me = await auth(token);
    if (!me) return fail(401, 'Wrong or missing wallet key.');
    if (method === 'GET' && path === '/api/me') return ok(Object.assign(view(me), { inbox: me.inbox }));
    if (method !== 'POST') return fail(404, 'Not found.');

    if (path === '/api/ack') { me.inbox = []; await save(me); return ok(view(me)); }
    if (path === '/api/earn') {
      var score = Number(body.score);
      if (!Number.isFinite(score) || score < 0) return fail(400, 'Bad score.');
      if (now() - me.lastEarn < LIMITS.secondsBetweenEarns * 1000) return fail(429, 'Too soon. Play a bit longer.');
      var won = Math.max(0, Math.min(Math.floor(score / 1000), LIMITS.earnPerDay - me.earnedToday));
      me.balance += won; me.earned += won; me.earnedToday += won; me.lastEarn = now();
      await save(me); await rank(me);
      return ok(Object.assign(view(me), { won: won }));
    }
    var item = body.item ? (Object.prototype.hasOwnProperty.call(ITEMS, body.item) ? ITEMS[body.item] : null) : null;
    if (body.item && !item) return fail(400, 'No such item.');
    if (path === '/api/buy') {
      if (!item) return fail(400, 'No such item.');
      if (me.items.indexOf(body.item) >= 0) return fail(409, 'You already have it.');
      if (me.balance < item.price) return fail(402, 'Not enough Bucks.');
      me.balance -= item.price; me.items.push(body.item); await save(me); await rank(me);
      return ok(view(me));
    }
    if (path === '/api/send') {
      var id = String(body.id || '');
      if (id && me.ids.indexOf(id) >= 0) return ok(view(me));                  /* a retry: already done */
      if (busy('send:' + me.code, LIMITS.sendsPerMinute) || me.sentToday >= LIMITS.sendsPerDay) return fail(429, 'Slow down. The goose is tired.');
      if (me.earned < 1) return fail(403, 'Earn a Buck in the game before you send any.');
      var them = await load(body.to);
      if (!them) return fail(404, 'No such wallet.');
      if (them.code === me.code) return fail(400, 'That is your own wallet.');
      var amount = item ? item.price : Number(body.amount);
      if (!Number.isInteger(amount) || amount < 1 || amount > LIMITS.maxSend) return fail(400, 'Send a whole number of Bucks.');
      if (me.balance < amount) return fail(402, 'Not enough Bucks.');
      if (item && them.items.indexOf(body.item) >= 0) return fail(409, 'They already have it.');
      var note = NOTES[Number(body.note)] || NOTES[0];
      me.balance -= amount; me.sentToday++; if (id) me.ids = me.ids.concat(id.slice(0, 40)).slice(-20);
      if (item) them.items.push(body.item); else them.balance += amount;
      them.inbox = them.inbox.concat({ from: me.code, item: body.item || null, amount: item ? 0 : amount, note: note }).slice(-LIMITS.inbox);
      await save(me); await save(them); await rank(me); await rank(them);
      await record({ from: me.code, to: them.code, amount: item ? 0 : amount, item: body.item || null, note: note });
      return ok(view(me));
    }
    return fail(404, 'Not found.');
  }

  /* one request at a time, so two sends can never spend the same Buck */
  this.handle = function (method, path, body, ip, token) {
    var run = line.then(function () { return route(method, path, body, ip, token); });
    line = run.catch(function () {});
    return run;
  };
}

var api = { Bank: Bank, ITEMS: ITEMS, NOTES: NOTES, LIMITS: LIMITS };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.CB = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
