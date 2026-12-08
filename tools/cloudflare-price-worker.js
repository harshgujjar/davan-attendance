// davan-price - live prices for My Money (money.html), on demand, 0 GitHub minutes (user, 07-Dec-2026: "fetch present data without waiting").
// GET /?s=WIPRO,TCS&h=WIPRO&c=SOLINR,BTCINR  ->  { t, sh: { WIPRO: { p, prev, t, src } }, hist: { WIPRO: { 'yyyy-mm-dd': close } }, cx: { SOLINR: { l, a, b, chg } } }
// h = up to 5 symbols that also get 2 years of daily closes (for 'last at this price').
// US shares (v2, money.html v1.46): u=AAPL,NVDA (prices in $), uh=AAPL (2 years of closes), fx=1 (USD -> INR rate)
//   -> us: { AAPL: { p, prev, t, src } }, uhist: { AAPL: {...} }, fx: { p, prev, t }, fxhist (when fx=2)
// Shares: Yahoo chart (NSE, .NS) -> Google Finance page fallback. Crypto: CoinDCX public ticker (last / ask = buy / bid = sell).
// Sees only symbol names, never amounts. Each answer is cached 60 s so taps never hammer the sources.
const UA = { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36', 'Accept': '*/*' };
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET, OPTIONS', 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'public, max-age=60' };
const ok = (s) => /^[A-Z0-9&\-_.]{1,20}$/.test(s);
const list = (u, k) => [...new Set((u.searchParams.get(k) || '').toUpperCase().split(',').map((x) => x.trim()).filter(ok))].slice(0, 40);

async function yahoo(sym, hist, sfx) {
  for (const host of ['query1', 'query2']) {
    try {
      const r = await fetch(`https://${host}.finance.yahoo.com/v8/finance/chart/${sym.replace(/[^A-Za-z0-9.=\-&^]/g, '')}${sfx === undefined ? '.NS' : sfx}?range=${hist ? '2y' : '5d'}&interval=1d`, { headers: UA, cf: { cacheTtl: 60 } });
      if (!r.ok) continue;
      const x = (await r.json()).chart.result[0], m = x.meta, off = m.gmtoffset != null ? m.gmtoffset : 19800, day = (t) => new Date((t + off) * 1000).toISOString().slice(0, 10), h = {};
      const pt = m.regularMarketTime || Math.floor(Date.now() / 1000), pday = day(pt), dp = sym.includes('=') ? 4 : 2;   /* dates in the exchange's own time zone; prev = last close BEFORE the price's day */
      (x.timestamp || []).forEach((t, i) => { const c = ((x.indicators.quote[0] || {}).close || [])[i]; if (c != null && day(t) < pday) h[day(t)] = Math.round(c * 10 ** dp) / 10 ** dp; });
      const ks = Object.keys(h).sort();
      if (m.regularMarketPrice) return { v: { p: m.regularMarketPrice, prev: ks.length ? h[ks[ks.length - 1]] : (m.chartPreviousClose || null), t: pt, src: 'yahoo' }, h: hist ? h : null };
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
// ch=BTC,SOL (v4, money.html v1.55): up to 3 coins -> chist: { BTC: { 'yyyy-mm-dd': ₹ close } } (Yahoo BTC-INR), for coins not held.
// nh=1 (v3, money.html v1.51): NSE trading holidays -> nsehol: { 'yyyy-mm-dd': name } (NSE refuses GitHub's servers).
async function nseHol() {
  try {
    const hd = Object.assign({}, UA, { 'Accept': 'application/json, text/plain, */*', 'Accept-Language': 'en-US,en;q=0.9', 'Referer': 'https://www.nseindia.com/resources/exchange-communication-holidays' });
    const home = await fetch('https://www.nseindia.com/', { headers: hd }), ck = (home.headers.getSetCookie ? home.headers.getSetCookie() : [home.headers.get('set-cookie') || '']).map((c) => c.split(';')[0]).filter(Boolean).join('; ');
    const r = await fetch('https://www.nseindia.com/api/holiday-master?type=trading', { headers: Object.assign(hd, ck ? { Cookie: ck } : {}) });
    if (!r.ok) return { _err: 'http ' + r.status };
    const mo = { Jan: '01', Feb: '02', Mar: '03', Apr: '04', May: '05', Jun: '06', Jul: '07', Aug: '08', Sep: '09', Oct: '10', Nov: '11', Dec: '12' }, o = {};
    for (const x of (await r.json()).CM || []) { const m = String(x.tradingDate).match(/(\d+)-(\w{3})-(\d{4})/); if (m && mo[m[2]]) o[`${m[3]}-${mo[m[2]]}-${m[1].padStart(2, '0')}`] = String(x.description || 'holiday').trim(); }
    return o;
  } catch (e) { return { _err: String(e).slice(0, 80) }; }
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
    const uh = list(u, 'uh').slice(0, 5), us = [...new Set(list(u, 'u').concat(uh))].slice(0, 30), usd = {}, uhist = {}, fq = u.searchParams.get('fx'), out = {};
    await Promise.all(us.map(async (x) => { const y = await yahoo(x, uh.includes(x), ''); if (y) { usd[x] = y.v; if (y.h) uhist[x] = y.h; } }));
    if (u.searchParams.get('nh')) out.nsehol = await nseHol();
    const ch = list(u, 'ch').slice(0, 3); if (ch.length) { out.chist = {}; await Promise.all(ch.map(async (x) => { const y = await yahoo(x + '-INR', true, ''); if (y && y.h) out.chist[x] = y.h; })); }
    if (fq) { const y = await yahoo('USDINR=X', fq === '2', ''); if (y) { out.fx = y.v; if (y.h) out.fxhist = y.h; } }
    const res = new Response(JSON.stringify(Object.assign({ t: Math.floor(Date.now() / 1000), sh, hist, cx: await coins(c), us: usd, uhist }, out)), { headers: CORS });
    ctx.waitUntil(cache.put(key, res.clone()));
    return res;
  },
};
