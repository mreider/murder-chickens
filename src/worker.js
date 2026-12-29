/* The parody price API. Everything else on the site is a static file. */
import Bucks from '../web/bucks.js';

const json = (body, status = 200) => new Response(JSON.stringify(body, null, 2), { status,
  headers: { 'content-type': 'application/json; charset=utf-8', 'access-control-allow-origin': '*', 'cache-control': 'public, max-age=30' } });

export default {
  async fetch(request) {
    const url = new URL(request.url);
    if (url.pathname === '/api/price') return json(Bucks.quote(Date.now()));
    if (url.pathname === '/api/history') {
      const hours = Math.max(1, Math.min(168, Number(url.searchParams.get('hours')) || 24));
      const q = Bucks.quote(Date.now());
      return json({ name: q.name, parody: true, money_value: 0, unit: 'eggs', hours, points: Bucks.history(Date.now(), hours), notice: q.notice });
    }
    return new Response('Not found', { status: 404 });
  }
};
