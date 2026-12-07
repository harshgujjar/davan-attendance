// davan-price - live prices for My Money (money.html), on demand, 0 GitHub minutes (user, 07-Dec-2026: "fetch present data without waiting").
// GET /?s=WIPRO,TCS&h=WIPRO&c=SOLINR,BTCINR  ->  { t, sh: { WIPRO: { p, prev, t, src } }, hist: { WIPRO: { 'yyyy-mm-dd': close } }, cx: { SOLINR: { l, a, b, chg } } }
// h = up to 5 symbols that also get 2 years of daily closes (for 'last at this price').
// Shares: Yahoo chart (NSE, .NS) -> Google Finance page fallback. Crypto: CoinDCX public ticker (last / ask = buy / bid = sell).
// Sees only symbol names, never amounts. Each answer is cached 60 s so taps never hammer the sources.
const UA = { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36', 'Accept': '*/*' };
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET, OPTIONS', 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'public, max-age=60' };
const ok = (s) => /^[A-Z0-9&\-_.]{1,20}$/.test(s);
const list = (u, k) => [...new Set((u.searchParams.get(k) || '').toUpperCase().split(',').map((x) => x.trim()).filter(ok))].slice(0, 40);

const istDay = (t) => new Date(t * 1000 + 19800000).toISOString().slice(0, 10);
async function yahoo(sym, hist) {
  for (const host of ['query1', 'query2']) {
    try {
      const r = await fetch(`https://${host}.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(sym)}.NS?range=${hist ? '2y' : '5d'}&interval=1d`, { headers: UA, cf: { cacheTtl: 60 } });
      if (!r.ok) continue;
      const x = (await r.json()).chart.result[0], m = x.meta, today = istDay(Math.floor(Date.now() / 1000)), h = {};
      (x.timestamp || []).forEach((t, i) => { const c = ((x.indicators.quote[0] || {}).close || [])[i]; if (c != null && istDay(t) < today) h[istDay(t)] = Math.round(c * 100) / 100; });
      const ks = Object.keys(h).sort();
      if (m.regularMarketPrice) return { v: { p: m.regularMarketPrice, prev: ks.length ? h[ks[ks.length - 1]] : (m.chartPreviousClose || null), t: m.regularMarketTime || Math.floor(Date.now() / 1000), src: 'yahoo' }, h: hist ? h : null };
    } catch (e) { /* next */ }
  }
  return null;
}
async function google(sym) {
  try {
    const r = await fetch(`https://www.google.com/finance/quote/${encodeURIComponent(sym)}:NSE?hl=en`, { headers: UA, cf: { cacheTtl: 60 } });
    const h = await r.text(), m = h.match(/data-last-price="([\d.]+)"/), pv = h.match(/Previous close<\/div>.*?₹([\d,]+\.?\d*)/s);
    if (m) return { p: +m[1], prev: pv ? +pv[1].replace(/,/g, '') : null, t: Math.floor(Date.now() / 1000), src: 'google' };
  } catch (e) { /* none */ }
  return null;
}
async function coins(want) {
  if (!want.length) return {};
  try {
    const r = await fetch('https://api.coindcx.com/exchange/ticker', { headers: UA, cf: { cacheTtl: 30 } }), o = {};
    for (const t of await r.json()) if (want.includes(String(t.market).toUpperCase())) o[t.market.toUpperCase()] = { l: +t.last_price, a: +(t.ask || t.last_price), b: +(t.bid || t.last_price), chg: +(t.change_24_hour || 0), t: (t.timestamp > 1e12 ? Math.floor(t.timestamp / 1000) : t.timestamp) || Math.floor(Date.now() / 1000) };
    return o;
  } catch (e) { return {}; }
}

export default {
  async fetch(req, env, ctx) {
    if (req.method === 'OPTIONS') return new Response(null, { headers: CORS });
    const u = new URL(req.url), cache = caches.default, key = new Request(u.toString(), { method: 'GET' });
    const hit = await cache.match(key); if (hit) return hit;
    const hs = list(u, 'h').slice(0, 5), s = [...new Set(list(u, 's').concat(hs))].slice(0, 40), c = list(u, 'c'), sh = {}, hist = {};
    await Promise.all(s.map(async (x) => { const y = await yahoo(x, hs.includes(x)); if (y) { sh[x] = y.v; if (y.h) hist[x] = y.h; } else { const g = await google(x); if (g) sh[x] = g; } }));
    const res = new Response(JSON.stringify({ t: Math.floor(Date.now() / 1000), sh, hist, cx: await coins(c) }), { headers: CORS });
    ctx.waitUntil(cache.put(key, res.clone()));
    return res;
  },
};
