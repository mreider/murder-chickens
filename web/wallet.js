/* Talks to the bank. Where there is no server (the test copy) it runs a practice bank in this browser. */
(function (root) {
'use strict';
function read(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
function write(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

var mem = {}, store = {
  get: async function (k) { var v = read('mc-bank:' + k); if (v === null) v = mem[k]; return v === undefined ? undefined : JSON.parse(v); },
  put: async function (k, v) { mem[k] = JSON.stringify(v); write('mc-bank:' + k, mem[k]); }
};
var practice = null, mode = null;

async function server(method, path, body, token) {
  var h = {}; if (token) h.authorization = 'Bearer ' + token; if (body) h['content-type'] = 'application/json';
  var r = await fetch(path, { method: method, headers: h, body: body ? JSON.stringify(body) : undefined });
  if (!/application\/json/.test(r.headers.get('content-type') || '')) throw new Error('no bank here');
  return { status: r.status, body: await r.json() };
}
async function detect() {
  if (mode) return mode;
  try { await server('GET', '/api/ledger'); mode = 'server'; }
  catch (e) { mode = 'practice'; practice = new root.CB.Bank(store); }
  return mode;
}
async function call(method, path, body) {
  await detect();
  var token = read('mc-token-' + mode);
  var r = mode === 'server' ? await server(method, path, body, token) : await practice.handle(method, path, body, 'here', token);
  if (r.status >= 400) throw new Error(r.body.error);
  return r.body;
}
async function open() {
  await detect();
  if (read('mc-token-' + mode)) { try { return await call('GET', '/api/me'); } catch (e) { if (!/wallet key/.test(e.message)) throw e; } }
  var w = await call('POST', '/api/wallet'); write('mc-token-' + mode, w.token);
  if (mode === 'practice') { var s = await store.get('w:' + w.code); s.balance = 1000; s.earned = 1; await store.put('w:' + w.code, s); }
  return call('GET', '/api/me');
}
/* what you are wearing is remembered in this browser */
function worn() { try { return JSON.parse(read('mc-worn')) || {}; } catch (e) { return {}; } }
function wear(kind, id) { var w = worn(); if (id) w[kind] = id; else delete w[kind]; write('mc-worn', JSON.stringify(w)); }

root.Wallet = {
  open: open, call: call, mode: detect, worn: worn, wear: wear,
  has: async function () { await detect(); return !!read('mc-token-' + mode); },
  earn: async function (score) { try { await open(); return await call('POST', '/api/earn', { score: score }); } catch (e) { return null; } },
  /* practice only: a pretend friend sends you something, so the goose can be seen */
  testGoose: async function () {
    var me = await open(); if (mode !== 'practice') return;
    var w = await store.get('w:' + me.code); w.inbox = [{ from: 'HEN-FRIEND-EGGS', item: null, amount: 5, note: 'Sorry about the goose' }]; w.balance += 5; await store.put('w:' + me.code, w);
  }
};
})(this);
