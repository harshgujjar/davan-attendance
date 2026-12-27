// davan-price - live prices for My Money (money.html), on demand, 0 GitHub minutes (user, 07-Dec-2026: "fetch present data without waiting").
// GET /?s=WIPRO,TCS&h=WIPRO&c=SOLINR,BTCINR  ->  { t, sh: { WIPRO: { p, prev, t, src } }, hist: { WIPRO: { 'yyyy-mm-dd': close } }, cx: { SOLINR: { l, a, b, chg } } }
// h = up to 5 symbols that also get 2 years of daily closes (for 'last at this price').
// v16 (16-Dec-2026, money.html v3.49 💰 Dividend): dv=ITC,TCS (up to 10 NSE symbols) -> dv: { ITC: { p, d: [[yyyy-mm-dd, ₹ per share], ...], c: [[yyyy-mm, close], ...] } }
//   10 years of dividends + monthly closes from Yahoo (cached 6 h at Cloudflare).
// v15 (14-Dec-2026, money.html v2.52): cxi=BTC,ETH -> cxi: { BTC: [[unix, ₹ close], ...] } last 24 h, 15-min CoinDCX candles (I-BTC_INR).
// v14 (14-Dec-2026, money.html v2.51 "show graph"): ixi=NIFTY,SPX -> ixi: { NIFTY: [[unix, price], ...] } today's 5-minute line (last market day when closed).
// v13 (14-Dec-2026, app m13 market bells "like Dhan"): ix=1 -> ix: { NIFTY: { n, p, prev, o, hi, lo, t }, BANKNIFTY, SENSEX, VIX, SPX, NASDAQ, DOW }
//   (Yahoo chart of the index: today's open / high / low from the day bar, prev = last close before today).
// US company facts (v12, money.html v2.27): uf=AMZN -> uf: {AMZN: {name, sector, about, mcap, pe, fpe, pm, rg, eg, beta}, SPY: {pe}}
// US shares (v2, money.html v1.46): u=AAPL,NVDA (prices in $), uh=AAPL (2 years of closes), fx=1 (USD -> INR rate)
//   -> us: { AAPL: { p, prev, t, src } }, uhist: { AAPL: {...} }, fx: { p, prev, t }, fxhist (when fx=2)
// Shares: Moneycontrol -> NSE -> Yahoo chart (.NS) (v31). Crypto: CoinDCX public ticker (last / ask = buy / bid = sell).
// v11 (11-Dec-2026, money.html v2.22): news - Workers AI now answers chat.completion style (response = parsed object) -> aiText(); headlines must
//   name the company; + up to 6 🌍 market / world headlines (w: 1) rated for this share; more models.
// v10 (08-Dec-2026, money.html v1.70): NSE SME shares (e.g. ICELCO = IC Electricals): Yahoo knows them only as SYM-SM.NS, with little or no
//   history -> s= / h= try SYM-SM.NS after SYM.NS; x= falls back to Screener's daily price chart (close + volume, o = h = l = close) when Yahoo has
//   under 60 days; the result says src: 'screener'.
// v9 (08-Dec-2026, money.html v1.66): ai=tip&n=SYM&nn=name&c=<facts, max 900 chars> -> tipai: { t, m } = ✨ one plain line on what a tip
//   means now (facts from the app + this week's headlines), Workers AI, same model list; cached 6 h per question; no AI = no line.
// v8 (08-Dec-2026, money.html v1.65): f= adds bi (Screener 'Broad Industry') + mkt (its market code, e.g. IN0101) for the sector of shares
//   outside the Nifty 200; ev=1 -> ev: { SYM: 'yyyy-mm-dd' } next board meeting for results (NSE event calendar, cookie like nh=), cached 6 h.
// v7 (08-Dec-2026, money.html v1.59): n=SYM&nn=Company name -> news: {items:[{t,src,d,u,r}], ai, sum, m} = Google News (last 7 days, up to 8
//   headlines); ✨ r = +1 good / 0 / -1 bad for someone who owns the share + a one-line summary, by Workers AI (binding AI, models tried
//   in order, any failure = headlines without ratings). Cached 6 h, so one share costs at most 4 AI calls a day.
// v6 (08-Dec-2026): q= company name search (Screener.in); f= adds reserves, ttmProfit / ttmSales, qYoY.
// v5 (08-Dec-2026): x= daily open/high/low/close/volume up to 10 years, f= company numbers (Screener.in) for the 🔍 Advisor.
// v27 (17-Dec-2026, money.html v3.71 ⏱ Today chart): i5=DLF,TCS (up to 3 NSE symbols) -> i5: { DLF: [[unix sec, close], ...] } - today's 5-minute line (Yahoo, cached 60 s).
// v28 (17-Dec-2026, money.html v3.74): i5 gives the last 5 market days of 5-minute closes (Today chart uses the last day; 'the other way' since an alert was set uses all).
// v29 (17-Dec-2026, money.html v3.75): i5 points are [t, close, low, high] - the dip inside a 5-minute bar counts for 'the other way'.
// v30 (27-Dec-2026, money.html v5.62): no Google for prices. Yahoo -> Moneycontrol -> NSE. A price that stands still for 3 working days is checked with
//      Moneycontrol. Changed NSE codes (ICICIPRULI -> ICICILIFE) come from NSE's own list, answers keep the old name. &via=yahoo|moneycontrol|nse = that source only (tests, backup job).
// v31 (28-Dec-2026, money.html v5.63): shares in the user's order: Moneycontrol -> NSE -> Yahoo. &skip=moneycontrol,nse = as if those were down (tests).
// Sees only symbol names, never amounts. Each answer is cached 60 s so taps never hammer the sources.
const UA = { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36', 'Accept': '*/*' };
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET, OPTIONS', 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'public, max-age=60' };
const ok = (s) => /^[A-Z0-9&\-_.]{1,20}$/.test(s);
const list = (u, k) => [...new Set((u.searchParams.get(k) || '').toUpperCase().split(',').map((x) => x.trim()).filter(ok))].slice(0, 40);

async function yahoo(sym, hist, sfx) {
  const y = await yahoo1(sym, hist, sfx); if (y || sfx !== undefined) return y;
  return yahoo1(sym, hist, '-SM.NS');   /* NSE SME board */
}
async function yahoo1(sym, hist, sfx) {
  for (const host of ['query1', 'query2']) {
    try {
      const r = await fetch(`https://${host}.finance.yahoo.com/v8/finance/chart/${sym.replace(/[^A-Za-z0-9.=\-&^]/g, '')}${sfx === undefined ? '.NS' : sfx}?range=${hist ? '2y' : '5d'}&interval=1d`, { headers: UA, cf: { cacheTtl: 60 } });
      if (!r.ok) continue;
      const x = (await r.json()).chart.result[0], m = x.meta, off = m.gmtoffset != null ? m.gmtoffset : 19800, day = (t) => new Date((t + off) * 1000).toISOString().slice(0, 10), h = {};
      const pt = m.regularMarketTime || Math.floor(Date.now() / 1000), pday = day(pt), dp = sym.includes('=') ? 4 : 2;   /* dates in the exchange's own time zone; prev = last close BEFORE the price's day */
      (x.timestamp || []).forEach((t, i) => { const c = ((x.indicators.quote[0] || {}).close || [])[i]; if (c != null && day(t) < pday) h[day(t)] = Math.round(c * 10 ** dp) / 10 ** dp; });
      const ks = Object.keys(h).sort();
      if (m.regularMarketPrice) return { v: { p: m.regularMarketPrice, prev: ks.length ? h[ks[ks.length - 1]] : (m.chartPreviousClose || null), t: pt, src: 'yahoo', lo: m.regularMarketDayLow || null, hi: m.regularMarketDayHigh || null }, h: hist ? h : null };   /* lo / hi (15-Dec-2026): today's low / high for the My Money price alerts (app m24) */
    } catch (e) { /* next */ }
  }
  return null;
}
/* NSE's list of changed share codes: { old: new }, read once a day; {} when it cannot be read (Moneycontrol follows changed codes by itself) */
let REN = {}, RENT = 0;
async function ren() {
  if (Date.now() - RENT < 6 * 3600e3) return REN;
  try {
    const r = await fetch('https://nsearchives.nseindia.com/content/equities/symbolchange.csv', { headers: { 'User-Agent': 'Mozilla/5.0' }, cf: { cacheTtl: 43200 } });
    if (r.ok) {
      const st = {}, now = Date.now(), o = {};
      for (const l of (await r.text()).split(/\r?\n/).slice(1)) { const m = l.toUpperCase().match(/,([^,]+),([^,]+),(\d\d-[A-Z]{3}-\d{4})\s*$/); if (!m) continue; const t = Date.parse(m[3].replace(/-/g, ' ') + ' UTC'); if (t <= now && t > now - 5 * 366 * 864e5) (st[m[1].trim()] = st[m[1].trim()] || []).push([t, m[2].trim()]); }
      for (const k of Object.keys(st)) { let c = k, t = 0; for (let i = 0; i < 5; i++) { const n = (st[c] || []).filter((x) => x[0] > t).sort((x, y) => x[0] - y[0])[0]; if (!n) break; t = n[0]; c = n[1]; } if (c !== k) o[k] = c; }
      if (Object.keys(o).length) REN = o;
    }
  } catch (e) { /* the last good list stays */ }
  RENT = Date.now(); return REN;
}
const rn = (x) => REN[x] || x, istDay = (t) => new Date((t + 19800) * 1000).toISOString().slice(0, 10);
/* working days between the price's day and today */
function wdOld(t) { let n = 0; for (let d = Date.parse(istDay(t)) + 864e5, e = Date.parse(istDay(Date.now() / 1000)); d <= e && n < 9; d += 864e5) if (![0, 6].includes(new Date(d).getUTCDay())) n++; return n; }
async function moneycontrol(sym, hist) {
  try {
    const n = Math.floor(Date.now() / 1000), r = await fetch(`https://priceapi.moneycontrol.com/techCharts/indianMarket/stock/history?symbol=${encodeURIComponent(sym)}&resolution=1D&from=${n - (hist ? 731 : 20) * 86400}&to=${n}&countback=${hist ? 520 : 12}&currencyCode=INR`, { headers: { 'User-Agent': 'Mozilla/5.0' }, cf: { cacheTtl: 60 } });
    const j = await r.json(); if (j.s !== 'ok' || !j.t || !j.t.length) return null;
    const k = j.t.length - 1, d = istDay(Math.min(j.t[k], n)), h = {}; j.t.forEach((t, i) => { const y = istDay(t); if (j.c[i] && y < d) h[y] = Math.round(j.c[i] * 100) / 100; });
    const ks = Object.keys(h).sort(), end = Date.parse(d + 'T10:00:00Z') / 1000;   /* 3:30 pm */
    return { v: { p: +j.c[k], prev: ks.length ? h[ks[ks.length - 1]] : null, t: Math.min(n, end), src: 'moneycontrol', lo: (j.l || [])[k] || null, hi: (j.h || [])[k] || null }, h: hist ? h : null };
  } catch (e) { return null; }
}
/* NSE's open data service (MCP over HTTP): live quotes one by one */
async function nseLive(syms) {
  const U = 'https://mcp.nseindia.in/cmmkt/mcp', H = { 'Content-Type': 'application/json', 'Accept': 'application/json, text/event-stream', 'User-Agent': 'Mozilla/5.0' }, out = {}; let id = 0;
  const call = async (method, params) => {
    const b = { jsonrpc: '2.0', method }; if (params) { b.id = ++id; b.params = params; }
    const my = b.id, r = await fetch(U, { method: 'POST', headers: H, body: JSON.stringify(b) }), t = await r.text(); if (r.headers.get('mcp-session-id')) H['Mcp-Session-Id'] = r.headers.get('mcp-session-id');
    if (!params) return null;
    for (const l of (t.trim()[0] === '{' ? [t] : t.split('\n').filter((x) => x.startsWith('data:')).map((x) => x.slice(5)))) { const j = JSON.parse(l); if (j.id === my) return j.result; }
    return null;
  };
  try {
    await call('initialize', { protocolVersion: '2025-03-26', capabilities: {}, clientInfo: { name: 'price-check', version: '1' } }); await call('notifications/initialized');
    await Promise.all(syms.map(async (s) => { try {
      const q = JSON.parse(((await call('tools/call', { name: 'cm_get_stock_quote', arguments: { symbol: s } })).content || []).map((c) => c.text || '').join('')).stock;
      if (q && q.lastTradedPrice > 0 && q.latestTimestamp) out[s] = { v: { p: q.lastTradedPrice, prev: q.preClosePrice || null, t: Date.parse(q.latestTimestamp.slice(0, 19).replace(' ', 'T') + '+05:30') / 1000, src: 'nse', lo: q.lowPrice || null, hi: q.highPrice || null }, h: null };
    } catch (e) { /* this share only */ } }));
  } catch (e) { /* none */ }
  return out;
}
/* all shares of one request, in the user's order (v31): Moneycontrol; what is missing or stands still -> NSE -> Yahoo; the newest day wins, the earlier source keeps a tie */
async function shares(s, hs, via, skip) {
  const got = {}, use = (k) => (!via || via === k) && !skip.includes(k), put = (x, y) => { if (y && y.v && y.v.p > 0 && (!got[x] || istDay(y.v.t) > istDay(got[x].v.t))) got[x] = { v: y.v, h: y.h || (got[x] || {}).h }; };
  const weak = () => s.filter((x) => !got[x] || wdOld(got[x].v.t) >= 3);
  if (use('moneycontrol')) await Promise.all(s.map(async (x) => put(x, await moneycontrol(rn(x), hs.includes(x)))));
  if (use('nse')) { const w = weak(); if (w.length) { const q = await nseLive(w.map(rn)); w.forEach((x) => put(x, q[rn(x)])); } }
  if (use('yahoo')) await Promise.all(s.filter((x) => weak().includes(x) || (hs.includes(x) && !(got[x] || {}).h)).map(async (x) => { const y = await yahoo(rn(x), hs.includes(x)); put(x, y); if (y && y.h && got[x] && !got[x].h) got[x].h = y.h; }));
  return got;
}
// ch=BTC,SOL (v4, money.html v1.55): up to 3 coins -> chist: { BTC: { 'yyyy-mm-dd': ₹ close } } (Yahoo BTC-INR), for coins not held.
// nh=1 (v3, money.html v1.51): NSE trading holidays -> nsehol: { 'yyyy-mm-dd': name } (NSE refuses GitHub's servers).
const IX = [['NIFTY', '^NSEI', 'Nifty 50'], ['BANKNIFTY', '^NSEBANK', 'Nifty Bank'], ['SENSEX', '^BSESN', 'Sensex'], ['VIX', '^INDIAVIX', 'India VIX'],
  ['SPX', '^GSPC', 'S&P 500'], ['NASDAQ', '^IXIC', 'Nasdaq'], ['DOW', '^DJI', 'Dow Jones']];
async function idx1(ys) {
  for (const host of ['query1', 'query2']) {
    try {
      const r = await fetch(`https://${host}.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(ys)}?range=5d&interval=1d`, { headers: UA, cf: { cacheTtl: 30 } });
      if (!r.ok) continue;
      const x = (await r.json()).chart.result[0], m = x.meta, off = m.gmtoffset || 0, day = (t) => new Date((t + off) * 1000).toISOString().slice(0, 10), q = (x.indicators.quote || [])[0] || {};
      const pt = m.regularMarketTime || Math.floor(Date.now() / 1000), pd = day(pt), ts = x.timestamp || [], r2 = (v) => v == null ? null : Math.round(v * 100) / 100;
      let prev = null, o = null, hi = null, lo = null;
      ts.forEach((t, i) => { if (day(t) < pd && q.close && q.close[i] != null) prev = q.close[i]; if (day(t) === pd) { o = q.open && q.open[i]; hi = q.high && q.high[i]; lo = q.low && q.low[i]; } });
      if (m.regularMarketPrice) return { p: r2(m.regularMarketPrice), prev: r2(prev != null ? prev : m.chartPreviousClose), o: r2(o), hi: r2(hi), lo: r2(lo), t: pt, d: pd };
    } catch (e) { /* next */ }
  }
  return null;
}
async function intra(ys, rng, lh) {
  for (const host of ['query1', 'query2']) {
    try {
      const r = await fetch(`https://${host}.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(ys)}?range=${rng || '1d'}&interval=5m`, { headers: UA, cf: { cacheTtl: 60 } });
      if (!r.ok) continue;
      const x = (await r.json()).chart.result[0], q = (x.indicators.quote || [])[0] || {}, c = q.close || [], lo = q.low || [], hi = q.high || [], o = [], R = (v) => Math.round(v * 100) / 100;
      (x.timestamp || []).forEach((t, i) => { if (c[i] != null) o.push(lh && lo[i] != null && hi[i] != null ? [t, R(c[i]), R(lo[i]), R(hi[i])] : [t, R(c[i])]); });
      if (o.length) return o;
    } catch (e) { /* next */ }
  }
  return null;
}
async function cxLine(k) {
  try {
    const r = await fetch(`https://public.coindcx.com/market_data/candles?pair=I-${encodeURIComponent(k)}_INR&interval=15m&limit=97`, { headers: UA, cf: { cacheTtl: 60 } });
    if (!r.ok) return null;
    const a = await r.json(); if (!Array.isArray(a) || !a.length) return null;
    return a.map((x) => [Math.floor(x.time / 1000), +x.close]).filter((x) => x[1] > 0).sort((p, q) => p[0] - q[0]);
  } catch (e) { return null; }
}
async function indices() { const o = {}; await Promise.all(IX.map(async ([k, ys, n]) => { const v = await idx1(ys); if (v) o[k] = Object.assign({ n }, v); })); return o; }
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

// x=SYM,... (v5, money.html v1.57 🔍 Advisor): up to 10 symbols -> ohlc: { SYM: { d: [dates], o, h, l, c, v } } daily, xr = 1y | 2y | 5y | 10y (default 2y).
//   NSE symbols get .NS; xs=1 sends them as typed (indexes ^NSEI ^INDIAVIX ^GSPC, US tickers, BTC-USD).
// f=SYM (up to 3, NSE): company numbers from Screener.in -> fund: { SYM: { pe, medPE, roe, roce, de, salesG, profitG, qProfit, prom, ind, pros, cons ... } }
async function ohlc(sym, rng, raw) {
  let o = await ohlc1(sym, rng, raw);
  if (raw || (o && o.c.length >= 60)) return o;
  const sm = await ohlc1(sym + '-SM', rng, false); if (sm && (!o || sm.c.length > o.c.length)) o = sm;   /* NSE SME board: SYM-SM.NS */
  if (o && o.c.length >= 60) return o;
  const sc = await scrPx(sym, { '1y': 365, '2y': 730, '5y': 1825, '10y': 3650 }[rng] || 730);
  if (sc && sc.c.length > (o ? o.c.length : 0)) {
    if (o && o.d.length && o.d[o.d.length - 1] > sc.d[sc.d.length - 1]) { const k = o.d.length - 1; ['d', 'o', 'h', 'l', 'c', 'v'].forEach((f) => sc[f].push(o[f][k])); }   /* today's bar from Yahoo */
    return sc;
  }
  return o;
}
/* Screener.in daily price chart (close + volume) - for shares Yahoo has little history of */
async function scrPx(sym, dd) {
  try {
    let cid = null, cons = false;
    for (const path of ['/consolidated/', '/']) {
      const r = await fetch('https://www.screener.in/company/' + encodeURIComponent(sym) + path, { headers: UA, cf: { cacheTtl: 21600 } });
      if (!r.ok) continue; const h = await r.text(); cid = (h.match(/data-company-id="(\d+)"/) || [])[1]; cons = /data-consolidated="true"/.test(h); if (cid) break;
    }
    if (!cid) return null;
    const r = await fetch(`https://www.screener.in/api/company/${cid}/chart/?q=Price-Volume&days=${dd}${cons ? '&consolidated=true' : ''}`, { headers: UA, cf: { cacheTtl: 3600 } });
    if (!r.ok) return null;
    const ds = (await r.json()).datasets || [], P = ds.find((x) => x.metric === 'Price'), V = ds.find((x) => x.metric === 'Volume'), vol = {};
    if (!P || !P.values || P.values.length < 2) return null;
    (V && V.values || []).forEach((x) => { vol[x[0]] = +x[1] || 0; });
    const o = { d: [], o: [], h: [], l: [], c: [], v: [], cur: 'INR', src: 'screener' };
    P.values.forEach((x) => { const c = Math.round(+x[1] * 100) / 100; if (!(c > 0)) return; o.d.push(String(x[0]).slice(0, 10)); o.o.push(c); o.h.push(c); o.l.push(c); o.c.push(c); o.v.push(vol[x[0]] || 0); });
    return o.c.length ? o : null;
  } catch (e) { return null; }
}
async function divHist(sym) {
  for (const host of ['query1', 'query2']) {
    try {
      const r = await fetch(`https://${host}.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(sym)}.NS?range=10y&interval=1mo&events=div`, { headers: UA, cf: { cacheTtl: 21600 } });
      if (!r.ok) continue;
      const x = (await r.json()).chart.result[0], m = x.meta, off = m.gmtoffset != null ? m.gmtoffset : 19800, day = (t) => new Date((t + off) * 1000).toISOString().slice(0, 10), q = (x.indicators.quote || [])[0] || {};
      const d = Object.values((x.events || {}).dividends || {}).filter((v) => v && v.amount > 0).sort((a, b) => a.date - b.date).map((v) => [day(v.date), Math.round(v.amount * 100) / 100]);
      const c = []; (x.timestamp || []).forEach((t, i) => { if (q.close && q.close[i] != null) c.push([day(t).slice(0, 7), Math.round(q.close[i] * 100) / 100]); });
      return { p: m.regularMarketPrice || (c.length ? c[c.length - 1][1] : null), d, c };
    } catch (e) { /* next */ }
  }
  return null;
}
async function ohlc1(sym, rng, raw) {
  for (const host of ['query1', 'query2']) {
    try {
      const r = await fetch(`https://${host}.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(sym)}${raw ? '' : '.NS'}?range=${rng}&interval=1d`, { headers: UA, cf: { cacheTtl: 1800 } });
      if (!r.ok) continue;
      const x = (await r.json()).chart.result[0], m = x.meta, off = m.gmtoffset != null ? m.gmtoffset : 19800, q = x.indicators.quote[0] || {}, o = { d: [], o: [], h: [], l: [], c: [], v: [], cur: m.currency || '' };
      const rd = (n) => n == null ? null : Math.round(n * 100) / 100;
      (x.timestamp || []).forEach((t, i) => { if (q.close[i] == null) return; o.d.push(new Date((t + off) * 1000).toISOString().slice(0, 10)); o.o.push(rd(q.open[i])); o.h.push(rd(q.high[i])); o.l.push(rd(q.low[i])); o.c.push(rd(q.close[i])); o.v.push(q.volume[i] || 0); });
      if (o.c.length) return o;
    } catch (e) { /* next */ }
  }
  return null;
}
function scrParse(h) {
  const txt = (s) => s.replace(/<[^>]+>/g, ' ').replace(/&nbsp;|&#160;/g, ' ').replace(/&amp;/g, '&').replace(/&#x27;|&#39;/g, "'").replace(/\s+/g, ' ').trim();
  const num = (s) => { const m = String(s).replace(/,/g, '').match(/-?\d+(\.\d+)?/); return m ? +m[0] : null; };
  const o = {};
  const tr = h.indexOf('id="top-ratios"');
  if (tr > 0) {
    const part = h.slice(tr, h.indexOf('</ul>', tr));
    for (const li of part.split('<li').slice(1)) {
      const nm = (li.match(/class="name">([\s\S]*?)<\/span>/) || [])[1], nums = [...li.matchAll(/class="number">([^<]*)</g)].map((x) => num(x[1]));
      if (!nm) continue; const n = txt(nm);
      const key = { 'Market Cap': 'mcap', 'Current Price': 'p', 'Stock P/E': 'pe', 'Book Value': 'bv', 'Dividend Yield': 'dy', 'ROCE': 'roce', 'ROE': 'roe' }[n];
      if (key) o[key] = nums[0]; if (n === 'High / Low') { o.hi = nums[0]; o.lo = nums[1]; }
    }
  }
  const rng = (title) => { const i = h.indexOf('>' + title + '</th>'); if (i < 0) return null; const t = h.slice(i, h.indexOf('</table>', i)), r = {}; for (const m of t.matchAll(/<td>([^<]*):<\/td>\s*<td>([^<]*)<\/td>/g)) r[m[1].replace('Last Year', 'ly').replace(/ Years?/, 'y').replace('TTM', 'ttm').replace(/\s/g, '')] = num(m[2]); return r; };
  o.salesG = rng('Compounded Sales Growth'); o.profitG = rng('Compounded Profit Growth'); o.roeR = rng('Return on Equity'); o.pxG = rng('Stock Price CAGR');
  const sec = (id) => { const i = h.indexOf('<section id="' + id + '"'); return i < 0 ? '' : h.slice(i, h.indexOf('</section>', i)); };
  const row = (s, names) => {
    for (const r of s.split('<tr').slice(1)) {
      const tds = r.split('<td').slice(1).map((x) => x.slice(x.indexOf('>') + 1).split('</td>')[0]); if (!tds.length) continue;
      const nm = txt(tds[0]).replace(/\s*\+$/, '').trim();
      if (names.includes(nm)) return tds.slice(1).map((x) => num(txt(x)));
    }
    return null;
  };
  const q = sec('quarters'), pl = sec('profit-loss'), bs = sec('balance-sheet'), shp = sec('shareholding');
  const last = (a, n) => (a || []).filter((x) => x != null).slice(-n);
  o.qProfit = last(row(q, ['Net Profit']), 8); o.qSales = last(row(q, ['Sales', 'Revenue']), 8); o.opm = last(row(q, ['OPM %', 'Financing Margin %']), 4);
  const yoy = (a) => a.length >= 5 && a[a.length - 5] > 0 ? Math.round((a[a.length - 1] / a[a.length - 5] - 1) * 100) : null;
  o.qYoY = { sales: yoy(o.qSales), profit: yoy(o.qProfit) }; if (o.qProfit.length >= 4) o.ttmProfit = o.qProfit.slice(-4).reduce((a, b) => a + b, 0); if (o.qSales.length >= 4) o.ttmSales = o.qSales.slice(-4).reduce((a, b) => a + b, 0);
  o.yProfit = last(row(pl, ['Net Profit']), 6); o.ySales = last(row(pl, ['Sales', 'Revenue']), 6);
  const qh = q.match(/<thead>[\s\S]*?<\/thead>/); if (qh) o.qEnd = txt([...qh[0].matchAll(/<th[^>]*>([\s\S]*?)<\/th>/g)].slice(-1)[0][1]);
  const dep = row(bs, ['Deposits']), bor = row(bs, ['Borrowings', 'Borrowing']), eq = row(bs, ['Equity Capital']), res = row(bs, ['Reserves']);
  o.fin = !!dep;
  if (res) o.reserves = last(res, 1)[0];
  if (bor && eq && res) { const b = last(bor, 1)[0], e = last(eq, 1)[0] + last(res, 1)[0]; if (e > 0) o.de = Math.round(b / e * 100) / 100; }
  const pr = last(row(shp, ['Promoters']), 8); if (pr.length) { o.prom = pr[pr.length - 1]; if (pr.length >= 5) o.promChg = Math.round((pr[pr.length - 1] - pr[pr.length - 5]) * 100) / 100; }
  const bm = h.match(/href="\/market\/([A-Z0-9\/]+)"\s+target="_blank"\s+title="Broad Industry">([^<]*)</); if (bm) { o.mkt = bm[1].split('/').filter(Boolean).slice(0, 2).pop(); o.bi = txt(bm[2]); }
  o.ind = (h.match(/title="Industry">([^<]*)</) || [])[1]; o.sector = (h.match(/title="Broad Industry">([^<]*)</) || [])[1];
  if (o.ind) o.ind = txt(o.ind); if (o.sector) o.sector = txt(o.sector);
  o.name = txt((h.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || [])[1] || '');
  const li = (cls) => { const i = h.indexOf('class="' + cls + '"'); if (i < 0) return []; const t = h.slice(i, h.indexOf('</ul>', i)); return [...t.matchAll(/<li>([\s\S]*?)<\/li>/g)].map((x) => txt(x[1])).slice(0, 4); };
  o.pros = li('pros'); o.cons = li('cons');
  o.cid = (h.match(/data-company-id="(\d+)"/) || [])[1]; o.cons_ = /data-consolidated="true"/.test(h);
  return o;
}
// q=company name (v6, money.html v1.58 friend's tips): Screener.in search -> find: [{ name, sym, bse }] (bse = BSE code only, no NSE symbol)
async function find(q) {
  try {
    const r = await fetch('https://www.screener.in/api/company/search/?q=' + encodeURIComponent(q) + '&v=3', { headers: UA, cf: { cacheTtl: 86400 } });
    if (!r.ok) return [];
    return (await r.json()).filter((x) => x.id && x.url).map((x) => { const m = x.url.match(/\/company\/([^/]+)\//); return m ? { name: x.name, sym: m[1], bse: /^\d+$/.test(m[1]) } : null; }).filter(Boolean).slice(0, 5);
  } catch (e) { return []; }
}
async function company(sym) {
  const get = async (path) => { const r = await fetch('https://www.screener.in/company/' + encodeURIComponent(sym) + path, { headers: UA, cf: { cacheTtl: 21600 } }); return r.ok ? scrParse(await r.text()) : null; };
  try {
    let o = await get('/consolidated/');
    if (!o || !o.mcap || (o.qProfit || []).length < 4) { const s = await get('/'); if (s && s.mcap) o = s; }   /* no real consolidated numbers -> standalone */
    if (!o || !o.mcap) return { _err: 'not found on Screener' };
    if (o.cid) {
      try {
        const r = await fetch(`https://www.screener.in/api/company/${o.cid}/chart/?q=Price+to+Earning-Median+PE-EPS&days=1825${o.cons_ ? '&consolidated=true' : ''}`, { headers: UA, cf: { cacheTtl: 21600 } });
        if (r.ok) for (const d of (await r.json()).datasets || []) if (d.metric === 'Median PE' && d.values && d.values.length) o.medPE = +d.values[d.values.length - 1][1];
      } catch (e) { /* no median */ }
    }
    o.src = 'screener'; delete o.cid; return o;
  } catch (e) { return { _err: String(e).slice(0, 80) }; }
}

async function evCal() {
  try {
    const hd = Object.assign({}, UA, { 'Accept': 'application/json, text/plain, */*', 'Accept-Language': 'en-US,en;q=0.9', 'Referer': 'https://www.nseindia.com/companies-listing/corporate-filings-event-calendar' });
    const home = await fetch('https://www.nseindia.com/', { headers: hd }), ck = (home.headers.getSetCookie ? home.headers.getSetCookie() : [home.headers.get('set-cookie') || '']).map((c) => c.split(';')[0]).filter(Boolean).join('; ');
    const r = await fetch('https://www.nseindia.com/api/event-calendar', { headers: Object.assign(hd, ck ? { Cookie: ck } : {}) });
    if (!r.ok) return { _err: 'http ' + r.status };
    const mo = { Jan: '01', Feb: '02', Mar: '03', Apr: '04', May: '05', Jun: '06', Jul: '07', Aug: '08', Sep: '09', Oct: '10', Nov: '11', Dec: '12' }, o = {}, td = new Date(Date.now() + 19800000).toISOString().slice(0, 10);
    for (const x of await r.json()) {
      if (!/result/i.test((x.purpose || '') + ' ' + (x.bm_desc || ''))) continue;
      const m = String(x.date).match(/(\d+)-(\w{3})-(\d{4})/); if (!m || !mo[m[2]]) continue;
      const d = `${m[3]}-${mo[m[2]]}-${m[1].padStart(2, '0')}`, k = String(x.symbol || '').toUpperCase(); if (!k || d < td) continue;
      if (!o[k] || d < o[k]) o[k] = d;
    }
    return o;
  } catch (e) { return { _err: String(e).slice(0, 80) }; }
}
const NEWS_MODELS = ['@cf/meta/llama-3.3-70b-instruct-fp8-fast', '@cf/meta/llama-3.1-8b-instruct-fast', '@cf/mistralai/mistral-small-3.1-24b-instruct', '@cf/zai-org/glm-4.7-flash', '@cf/meta/llama-3.2-3b-instruct'];
const unx = (t) => String(t || '').replace(/<!\[CDATA\[|\]\]>/g, '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').trim();
const aiText = (a) => {   /* v11: Workers AI now answers chat.completion style - response can be an already-parsed object */
  const c = a && a.choices && a.choices[0] && a.choices[0].message && a.choices[0].message.content;
  if (c) return String(c);
  const r = a && a.response; return r == null ? '' : typeof r === 'string' ? r : JSON.stringify(r);
};
let RSS_ST = '';
async function rss(q, days, max, bq) {   /* Google News; it answers Cloudflare with 503 at times -> Bing News RSS (same items) */
  const a = await rss1('https://news.google.com/rss/search?q=' + encodeURIComponent(q) + '&hl=en-IN&gl=IN&ceid=IN:en', days, max);
  if (a.length) return a;
  return rss1('https://www.bing.com/news/search?q=' + encodeURIComponent(bq || q.replace(/\s*when:\d+d/g, '')) + '&format=rss&setmkt=en-IN&qft=interval%3d%228%22', days, max);
}
async function rss1(url, days, max) {
  const items = [];
  try {
    const r = await fetch(url, { headers: UA, cf: { cacheTtl: 1800 } });
    const x = r.ok ? await r.text() : ''; RSS_ST += r.status + '/' + x.length + ' ';
    for (const m of x.matchAll(/<item>([\s\S]*?)<\/item>/g)) {
      const g = (k) => unx((m[1].match(new RegExp('<' + k + '[^>]*>([\\s\\S]*?)</' + k + '>')) || [])[1]);
      let t = g('title'); const src = g('source') || g('News:Source'); if (src && t.endsWith(' - ' + src)) t = t.slice(0, -src.length - 3);
      t = t.replace(/\s+/g, ' ').trim();
      const d = Date.parse(g('pubDate')); if (!t || (d && Date.now() - d > (days + 1) * 864e5)) continue;
      if (!items.some((y) => y.t.toLowerCase() === t.toLowerCase())) items.push({ t, src, d: d || 0, u: g('link') });
    }
  } catch (e) { RSS_ST += 'E:' + String(e).slice(0, 80) + ' '; }
  return items.sort((a, b) => b.d - a.d).slice(0, max);
}
/* v12 (money.html v2.27 "Before you buy"): US company facts from Yahoo quoteSummary (needs a cookie + crumb, kept for the worker's life).
   uf=AMZN -> uf: { AMZN: {name, sector, industry, about, mcap, pe, fpe, pm, rg, eg, beta}, SPY: {pe} } - null when Yahoo refuses (the page says "facts not available today"). */
let YC = null;
async function yCrumb(force) {
  if (YC && !force && Date.now() - YC.at < 6 * 3600e3) return YC;
  try {
    const r1 = await fetch('https://fc.yahoo.com/', { headers: UA, redirect: 'manual' });
    const ck = (r1.headers.get('set-cookie') || '').split(/,(?=[^;]+=)/).map((c) => c.split(';')[0].trim()).filter((c) => /^A[13S]?=/.test(c) || /^A1S?=/.test(c)).join('; ') || (r1.headers.get('set-cookie') || '').split(';')[0];
    const r2 = await fetch('https://query1.finance.yahoo.com/v1/test/getcrumb', { headers: Object.assign({}, UA, { cookie: ck }) });
    const cr = (await r2.text()).trim();
    if (!r2.ok || !cr || cr.length > 30 || /[<{ ]/.test(cr)) return null;
    YC = { ck, cr, at: Date.now() }; return YC;
  } catch (e) { return null; }
}
async function usFacts(sym) {
  for (let i = 0; i < 2; i++) {
    const c = await yCrumb(i > 0); if (!c) return null;
    try {
      const r = await fetch('https://query1.finance.yahoo.com/v10/finance/quoteSummary/' + encodeURIComponent(sym) + '?modules=summaryProfile,defaultKeyStatistics,financialData,summaryDetail,price&crumb=' + encodeURIComponent(c.cr), { headers: Object.assign({}, UA, { cookie: c.ck }), cf: { cacheTtl: 21600 } });
      if (r.status === 401 || r.status === 403) continue;
      if (!r.ok) return null;
      const x = ((await r.json()).quoteSummary.result || [])[0]; if (!x) return null;
      const g = (m, k) => { const v = ((x[m] || {})[k] || {}).raw; return v == null ? null : Math.round(v * 10000) / 10000; }, sp = x.summaryProfile || {};
      return { name: (x.price || {}).longName || (x.price || {}).shortName || sym, sector: sp.sector || '', industry: sp.industry || '', about: String(sp.longBusinessSummary || '').slice(0, 400),
        mcap: g('summaryDetail', 'marketCap') || g('price', 'marketCap'), pe: g('summaryDetail', 'trailingPE'), fpe: g('summaryDetail', 'forwardPE'), pm: g('financialData', 'profitMargins'),
        rg: g('financialData', 'revenueGrowth'), eg: g('financialData', 'earningsGrowth'), beta: g('summaryDetail', 'beta') || g('defaultKeyStatistics', 'beta3Year') };
    } catch (e) { return null; }
  }
  return null;
}
async function news(sym, name, env) {
  const q = (name || sym).replace(/\b(ltd|limited|corporation|company)\b\.?/gi, '').trim();
  /* v11 (user 11-Dec-2026: "the news button never showed any information"; "US rates rose, gold fell - you didn't say"):
     only headlines that name the company (no Swiggy / other jewellers), plus 🌍 market & world news (RBI, US Fed, Nifty, gold, crude) of 3 days */
  const GEN = /^(india|indian|industries|ventures|e-commerce|ecommerce|enterprises|holdings|services|finance|financial|bank|jewellers|corp|the|and|of)$/i;
  const keys = [...new Set([q.split(/\s+/)[0]].concat(q.split(/\s+/).filter((w) => w.length > 3 && !GEN.test(w))).map((w) => w.toLowerCase()).filter((w) => w.length > 2))];
  const kq = keys.length > 1 ? '(' + keys.map((k) => '"' + k + '"').join(' OR ') + ')' : '"' + q + '"';   /* long names (FSN E-Commerce Ventures Nykaa) find nothing as one phrase */
  let items = await rss(kq + ' share OR stock when:7d', 7, 25, kq + ' shares');
  items = items.filter((y) => keys.some((k) => y.t.toLowerCase().includes(k))).slice(0, 8);   /* only news that names the company */
  const w1 = await rss('(RBI OR "Federal Reserve" OR "US Fed" OR "gold price" OR "crude oil") rate when:3d', 3, 15, '"Federal Reserve" OR RBI OR "gold price" OR "crude oil" rate'),
    w2 = await rss('Sensex Nifty market today when:2d', 2, 15, 'Sensex Nifty today');
  const world = w1.slice(0, 4).concat(w2.slice(0, 3)).filter((y, i, A) => !/[\u0900-\u0DFF]/.test(y.t) && A.findIndex((z) => z.t === y.t) === i).slice(0, 6).map((y) => Object.assign(y, { w: 1 }));
  items = items.concat(world);
  const out = { items, ai: false, st: RSS_ST.trim() }; RSS_ST = '';
  if (!items.length || !env.AI) return out;
  const prompt = 'Share: ' + q + ' (NSE ' + sym + ').\nHeadlines from the last 7 days (the ones marked [market] are about the whole market or the world):\n' + items.map((y, i) => (i + 1) + '. ' + (y.w ? '[market] ' : '') + y.t).join('\n') +
    '\n\nFor someone who OWNS this share, rate each headline: 1 = good news for the share, 0 = neutral or not about this company, -1 = bad news. ' +
    'For [market] lines rate how they affect THIS share (e.g. a US rate rise pulls gold and jewellery shares down). Then write ONE short plain-English sentence (max 30 words) on what the week\'s news, company and market, means for the share. Answer ONLY JSON: {"r":[numbers in order],"sum":"..."}';
  for (const model of NEWS_MODELS) {
    try {
      const a = await env.AI.run(model, { messages: [{ role: 'system', content: 'You rate stock-market news headlines. Reply with JSON only.' }, { role: 'user', content: prompt }], max_tokens: model.includes('glm') ? 1600 : 300 });
      const txt = aiText(a), j = JSON.parse((txt.match(/\{[\s\S]*\}/) || ['{}'])[0]);
      if (Array.isArray(j.r) && j.r.length >= items.length * 0.5) {
        items.forEach((y, i) => { const v = +j.r[i]; y.r = v > 0 ? 1 : v < 0 ? -1 : 0; });
        out.ai = true; out.sum = String(j.sum || '').slice(0, 220); out.m = model.split('/').pop(); return out;
      }
    } catch (e) {}
  }
  return out;
}
async function tipAi(sym, name, facts, env) {
  if (!env.AI || !facts) return null;
  const nw = await news(sym, name, {}), hl = (nw.items || []).slice(0, 6).map((y) => '- ' + y.t).join('\n');
  const prompt = 'Share: ' + (name || sym) + ' (NSE ' + sym + ').\nFacts from the investor\'s app (trust these numbers, do not invent others):\n' + facts +
    (hl ? '\nNews headlines this week:\n' + hl : '\nNo news this week.') +
    '\n\nIn 2 short plain-English sentences (max 45 words in all) tell the investor what this tip means NOW and what to wait for. Simple words, no jargon, no new numbers, no advice to borrow. Answer with the sentences only.';
  for (const model of NEWS_MODELS) {
    try {
      const a = await env.AI.run(model, { messages: [{ role: 'system', content: 'You explain stock tips to a careful Indian retail investor in very simple English.' }, { role: 'user', content: prompt }], max_tokens: model.includes('glm') ? 1500 : 160 });
      let t = aiText(a).replace(/<think>[\s\S]*?<\/think>/g, '').replace(/\s+/g, ' ').trim();
      if (t.length > 20) return { t: t.slice(0, 400), m: model.split('/').pop() };
    } catch (e) {}
  }
  return null;
}
export default {
  async fetch(req, env, ctx) {
    if (req.method === 'OPTIONS') return new Response(null, { headers: CORS });
    const u = new URL(req.url), cache = caches.default, key = new Request(u.toString(), { method: 'GET' });
    const hit = await cache.match(key); if (hit) return hit;
    const hs = list(u, 'h').slice(0, 5), s = [...new Set(list(u, 's').concat(hs))].slice(0, 40), c = list(u, 'c'), sh = {}, hist = {};
    await ren();
    { const g = s.length ? await shares(s, hs, u.searchParams.get('via') || '', (u.searchParams.get('skip') || '').split(',')) : {}; Object.keys(g).forEach((x) => { sh[x] = g[x].v; if (g[x].h) hist[x] = g[x].h; }); }
    const uh = list(u, 'uh').slice(0, 5), us = [...new Set(list(u, 'u').concat(uh))].slice(0, 30), usd = {}, uhist = {}, fq = u.searchParams.get('fx'), out = {};
    await Promise.all(us.map(async (x) => { const y = await yahoo(x, uh.includes(x), ''); if (y) { usd[x] = y.v; if (y.h) uhist[x] = y.h; } }));
    if (u.searchParams.get('nh')) out.nsehol = await nseHol();
    if (u.searchParams.get('ix')) out.ix = await indices();
    const ixi = (u.searchParams.get('ixi') || '').toUpperCase().split(',').filter((k) => IX.some((x) => x[0] === k)).slice(0, 7);
    const cxi = list(u, 'cxi').slice(0, 7); if (cxi.length) { out.cxi = {}; await Promise.all(cxi.map(async (k) => { const v = await cxLine(k); if (v) out.cxi[k] = v; })); }
    const i5 = (u.searchParams.get('i5') || '').split(',').map((x) => x.trim().toUpperCase()).filter((x) => /^[A-Z0-9&\-_.]{1,20}$/.test(x)).slice(0, 3); if (i5.length) { out.i5 = {}; await Promise.all(i5.map(async (x) => { const v = await intra(x.includes('.') ? x : rn(x) + '.NS', '5d', true); if (v) out.i5[x] = v; })); }
    if (ixi.length) { out.ixi = {}; await Promise.all(ixi.map(async (k) => { const v = await intra(IX.find((x) => x[0] === k)[1]); if (v) out.ixi[k] = v; })); }
    const ch = list(u, 'ch').slice(0, 3); if (ch.length) { out.chist = {}; await Promise.all(ch.map(async (x) => { const y = await yahoo(x + '-INR', true, ''); if (y && y.h) out.chist[x] = y.h; })); }
    const xl = (u.searchParams.get('x') || '').split(',').map((x) => x.trim()).filter((x) => /^[A-Za-z0-9&\-_.^=]{1,20}$/.test(x)).slice(0, 10), xr = ['1y', '2y', '5y', '10y'].includes(u.searchParams.get('xr')) ? u.searchParams.get('xr') : '2y', xraw = !!u.searchParams.get('xs');
    const dvl = (u.searchParams.get('dv') || '').split(',').map((x) => x.trim().toUpperCase()).filter((x) => /^[A-Z0-9&\-_.]{1,20}$/.test(x)).slice(0, 10);
    if (dvl.length) { out.dv = {}; await Promise.all(dvl.map(async (x) => { const y = await divHist(rn(x)); if (y) out.dv[x] = y; })); }
    if (xl.length) { out.ohlc = {}; await Promise.all(xl.map(async (x) => { const y = await ohlc(xraw ? x : rn(x.toUpperCase()), xr, xraw); if (y) out.ohlc[x] = y; })); }
    const fq2 = (u.searchParams.get('q') || '').slice(0, 60).trim(); if (fq2) out.find = await find(fq2);
    const uf = list(u, 'uf').slice(0, 2); if (uf.length) { out.uf = {}; await Promise.all(uf.concat(['SPY']).filter((x, i, A) => A.indexOf(x) === i).map(async (x) => { out.uf[x] = await usFacts(x); })); }
    const fl = list(u, 'f').slice(0, 3); if (fl.length) { out.fund = {}; await Promise.all(fl.map(async (x) => { out.fund[x] = await company(rn(x)); })); }
    const ns = (u.searchParams.get('n') || '').toUpperCase().trim(); if (ok(ns) && u.searchParams.get('ai') !== 'tip') out.news = await news(ns, (u.searchParams.get('nn') || '').slice(0, 80), env);
    const ev = u.searchParams.get('ev'); if (ev) out.ev = await evCal();
    const ai = u.searchParams.get('ai') === 'tip' && ok(ns) ? 1 : 0; if (ai) { delete out.news; out.tipai = await tipAi(ns, (u.searchParams.get('nn') || '').slice(0, 80), (u.searchParams.get('c') || '').slice(0, 900), env); }
    if (fq) { const y = await yahoo('USDINR=X', fq === '2', ''); if (y) { out.fx = y.v; if (y.h) out.fxhist = y.h; } }
    const long = (xl.length || fl.length || fq2 || ns || ev || ai) && !s.length && !c.length && !us.length;   /* history / company numbers only: keep 30 min */
    const res = new Response(JSON.stringify(Object.assign({ t: Math.floor(Date.now() / 1000), sh, hist, cx: await coins(c), us: usd, uhist }, out)), { headers: long ? Object.assign({}, CORS, { 'Cache-Control': 'public, max-age=' + (ai && !out.tipai ? 60 : ns || ev ? 21600 : 1800) }) : CORS });
    ctx.waitUntil(cache.put(key, res.clone()));
    return res;
  },
};
