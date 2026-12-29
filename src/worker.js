/* The parody price API and the Chicken Bucks bank. Everything else on the site is a static file. */
import Bucks from '../web/bucks.js';
import CB from '../web/bank.js';

const json = (body, status = 200, open = true) => new Response(JSON.stringify(body, null, 2), { status,
  headers: Object.assign({ 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }, open ? { 'access-control-allow-origin': '*' } : {}) });

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/price') return json(Bucks.quote(Date.now()));
    if (url.pathname === '/api/history') {
      const hours = Math.max(1, Math.min(168, Number(url.searchParams.get('hours')) || 24));
      const q = Bucks.quote(Date.now());
      return json({ name: q.name, parody: true, money_value: 0, unit: 'eggs', hours, points: Bucks.history(Date.now(), hours), notice: q.notice });
    }
    if (url.pathname.startsWith('/api/')) return env.BANK.get(env.BANK.idFromName('the-coop')).fetch(request);
    return new Response('Not found', { status: 404 });
  }
};

/* One object holds every balance, so transfers happen one at a time. */
export class Bank {
  constructor(state) {
    this.bank = new CB.Bank({ get: (k) => state.storage.get(k), put: (k, v) => state.storage.put(k, v) });
  }
  async fetch(request) {
    const url = new URL(request.url);
    let body = null;
    if (request.method === 'POST') {
      const text = await request.text();
      if (text.length > 1000) return json({ error: 'Too big.' }, 413, false);
      if (text) { try { body = JSON.parse(text); } catch (e) { return json({ error: 'Bad JSON.' }, 400, false); } }
    }
    const token = (request.headers.get('authorization') || '').replace(/^Bearer /, '');
    const r = await this.bank.handle(request.method, url.pathname, body, request.headers.get('cf-connecting-ip') || 'local', token);
    return json(r.body, r.status, url.pathname === '/api/ledger');
  }
}
