/* 🔍 My Money Advisor - the rules (money.html v1.57+). ONE file used by the app AND by the 5-year back-test
   (davan-scraper tools/advisor_bt.js), so what was tested is exactly what the app shows.
   Standard published formulas only (as in TA-Lib / pandas-ta): SMA, EMA, Wilder RSI / ATR / ADX, MACD 12-26-9.
   Score 0-100 from fixed rules (no AI). Company numbers (Screener.in) are a safety check on top: they can only hold a 🟢 back.
   Limits (numbers, words for the cut-offs) can be changed from data: money-advisor.json "cfg" (ADV.cfg is merged with it). */
(function (G) {
  var ADV = {};
  ADV.ver = 2; /* v2 = score from trend + momentum (back-test 08-Dec-2026) */
  ADV.cfg = { buy: { g: 80, y: 85, r: 95 }, avoid: 50, keep: 40, atrStop: 4, stopMin: 6, stopMax: 20, rr: 2, hold: 126, costPct: 0.65,
    w: { t200: 10, t50x: 10, t50: 5, t200r: 5, adx: 10, rs12: 15, rs6: 15, rs3: 10, hl: 10, vol: 10 } };

  function sma(a, p) { var o = new Array(a.length), s = 0; for (var i = 0; i < a.length; i++) { s += a[i]; if (i >= p) s -= a[i - p]; o[i] = i >= p - 1 ? s / p : null; } return o; }
  function ema(a, p) { var o = new Array(a.length), k = 2 / (p + 1), e = null; for (var i = 0; i < a.length; i++) { if (a[i] == null) { o[i] = null; continue; } e = e == null ? a[i] : a[i] * k + e * (1 - k); o[i] = e; } return o; }
  function wilder(a, p) { var o = new Array(a.length), s = 0, v = null; for (var i = 0; i < a.length; i++) { if (i < p) { s += a[i]; o[i] = null; if (i === p - 1) { v = s / p; o[i] = v; } } else { v = (v * (p - 1) + a[i]) / p; o[i] = v; } } return o; }

  /* all indicator lines for one share: bars = { d, o, h, l, c, v } (oldest first) */
  ADV.series = function (b) {
    var n = b.c.length, c = b.c, h = b.h.map(function (x, i) { return x == null ? c[i] : x; }), l = b.l.map(function (x, i) { return x == null ? c[i] : x; }), v = b.v || [];
    var tr = [], up = [], dn = [], pdm = [], mdm = [];
    for (var i = 0; i < n; i++) {
      var pc = i ? c[i - 1] : c[i];
      tr.push(Math.max(h[i] - l[i], Math.abs(h[i] - pc), Math.abs(l[i] - pc)));
      var ch = i ? c[i] - c[i - 1] : 0; up.push(ch > 0 ? ch : 0); dn.push(ch < 0 ? -ch : 0);
      var um = i ? h[i] - h[i - 1] : 0, dm = i ? l[i - 1] - l[i] : 0;
      pdm.push(um > dm && um > 0 ? um : 0); mdm.push(dm > um && dm > 0 ? dm : 0);
    }
    var au = wilder(up, 14), ad = wilder(dn, 14), atr = wilder(tr, 14), sp = wilder(pdm, 14), sm = wilder(mdm, 14);
    var rsi = au.map(function (x, i) { return x == null ? null : ad[i] === 0 ? 100 : 100 - 100 / (1 + x / ad[i]); });
    var pdi = sp.map(function (x, i) { return x == null || !atr[i] ? null : 100 * x / atr[i]; }), mdi = sm.map(function (x, i) { return x == null || !atr[i] ? null : 100 * x / atr[i]; });
    var dx = pdi.map(function (x, i) { return x == null ? 0 : (x + mdi[i]) ? 100 * Math.abs(x - mdi[i]) / (x + mdi[i]) : 0; }), adxR = wilder(dx.slice(14), 14), adx = new Array(14).fill(null).concat(adxR);
    var e12 = ema(c, 12), e26 = ema(c, 26), macd = c.map(function (x, i) { return i >= 25 ? e12[i] - e26[i] : null; }), sig = ema(macd, 9);
    var vu = [], vd = [];
    for (i = 0; i < n; i++) { vu.push(up[i] > 0 ? (v[i] || 0) : 0); vd.push(dn[i] > 0 ? (v[i] || 0) : 0); }
    return { n: n, d: b.d, o: b.o, h: h, l: l, c: c, v: v, s20: sma(c, 20), s50: sma(c, 50), s200: sma(c, 200), rsi: rsi, atr: atr, adx: adx, pdi: pdi, mdi: mdi, macd: macd, sig: sig, vu: sma(vu, 50), vd: sma(vd, 50) };
  };
  function maxOf(a, i0, i1) { var m = -Infinity; for (var i = Math.max(0, i0); i <= i1; i++) if (a[i] > m) m = a[i]; return m; }
  function minOf(a, i0, i1) { var m = Infinity; for (var i = Math.max(0, i0); i <= i1; i++) if (a[i] < m) m = a[i]; return m; }
  function worstFall(c, i0, i1) { var pk = -Infinity, w = 0; for (var i = Math.max(0, i0); i <= i1; i++) { if (c[i] > pk) pk = c[i]; var f = (pk - c[i]) / pk; if (f > w) w = f; } return w * 100; }
  ADV.rs = function (x) { var v = ADV.round(x); return v == null ? '—' : '₹' + v.toLocaleString('en-IN', { maximumFractionDigits: 2 }); };
  ADV.round = function (x) { return x == null ? null : x >= 1000 ? Math.round(x) : x >= 100 ? Math.round(x * 10) / 10 : Math.round(x * 100) / 100; };

  /* the price check on day i. ix = the market index series (ADV.series) + ixPos = { date: position } for "beats the market" */
  ADV.tech = function (S, i, ix, ixPos) {
    if (i == null) i = S.n - 1;
    if (i < 210 || S.s200[i] == null || S.atr[i] == null) return { score: null, short: true, n: S.n };
    var c = S.c[i], s50 = S.s50[i], s200 = S.s200[i], rsi = S.rsi[i], atr = S.atr[i], P = [], sc = 0, W = ADV.cfg.w;
    /* pts = points won (of max); max 0 = shown for information only (tested: it did not help pick winners) */
    function add(k, pts, max, txt, good) { sc += pts; P.push({ k: k, p: pts, m: max, ok: max ? (pts >= max * 0.99 ? 1 : pts > 0 ? 0 : -1) : good, t: txt }); }
    /* trend 40 */
    add('t200', c > s200 ? W.t200 : 0, W.t200, c > s200 ? 'Above its 200-day average (long trend up)' : 'Below its 200-day average (long trend down)');
    add('t50x', s50 > s200 ? W.t50x : 0, W.t50x, s50 > s200 ? '50-day average above 200-day (healthy)' : '50-day average below 200-day (weak)');
    add('t50', c > s50 ? W.t50 : 0, W.t50, c > s50 ? 'Above its 50-day average' : 'Below its 50-day average (short trend down)');
    var rise = S.s200[i - 20] != null && s200 > S.s200[i - 20];
    add('t200r', rise ? W.t200r : 0, W.t200r, rise ? '200-day average is rising' : '200-day average is falling');
    var adx = S.adx[i], adxOk = adx != null && adx > 20 && S.pdi[i] > S.mdi[i];
    add('adx', adxOk ? W.adx : 0, W.adx, adxOk ? 'Buyers in control (ADX ' + Math.round(adx) + ')' : (adx != null && S.mdi[i] > S.pdi[i] && adx > 20 ? 'Sellers in control (ADX ' + Math.round(adx) + ')' : 'No clear direction (ADX ' + Math.round(adx || 0) + ')'));
    /* momentum 40: beats the market over 12 / 6 / 3 months */
    var r3 = (c / S.c[i - 63] - 1) * 100, r6 = (c / S.c[i - 126] - 1) * 100, r12 = i >= 250 ? (c / S.c[i - 250] - 1) * 100 : null, x3 = null, x6 = null, x12 = null;
    if (ix && ixPos) { var j = ixPos[S.d[i]]; if (j == null) { for (var k = 1; k < 6 && j == null; k++) j = ixPos[S.d[i - k]]; } if (j != null && j >= 126) { x3 = (ix.c[j] / ix.c[j - 63] - 1) * 100; x6 = (ix.c[j] / ix.c[j - 126] - 1) * 100; if (j >= 250) x12 = (ix.c[j] / ix.c[j - 250] - 1) * 100; } }
    var b6 = x6 == null ? r6 > 0 : r6 > x6, b3 = x3 == null ? r3 > 0 : r3 > x3, b12 = r12 == null ? b6 : x12 == null ? r12 > 0 : r12 > x12;
    var mk = function (r, x, lab) { return (r >= 0 ? 'Up ' : 'Down ') + Math.abs(r).toFixed(0) + '% in ' + lab + (x != null ? (r > x ? ', better than the market (' : ', worse than the market (') + (x >= 0 ? '+' : '') + x.toFixed(0) + '%)' : ''); };
    add('rs12', b12 ? W.rs12 : 0, W.rs12, r12 == null ? 'Less than a year of prices' : mk(r12, x12, '12 months'));
    add('rs6', b6 ? W.rs6 : 0, W.rs6, mk(r6, x6, '6 months'));
    add('rs3', b3 ? W.rs3 : 0, W.rs3, mk(r3, x3, '3 months'));
    /* buyers 20 */
    var lowNow = minOf(S.l, i - 19, i), lowBefore = minOf(S.l, i - 59, i - 20), hl = lowNow > lowBefore;
    add('hl', hl ? W.hl : 0, W.hl, hl ? 'Making higher lows' : 'Made a lower low recently');
    var vr = S.vd[i] ? S.vu[i] / S.vd[i] : null;
    add('vol', vr == null ? W.vol / 2 : vr > 1.1 ? W.vol : vr > 0.9 ? W.vol / 2 : 0, W.vol, vr == null ? 'No volume data' : vr > 1.1 ? 'More buying than selling volume' : vr > 0.9 ? 'Buying and selling volume even' : 'More selling than buying volume');
    /* information only */
    var h52 = maxOf(S.c, i - 251, i), l52 = minOf(S.c, i - 251, i), off = (h52 - c) / h52 * 100, ap = atr / c * 100, dd = worstFall(S.c, i - 251, i);
    add('rsi', 0, 0, 'RSI ' + Math.round(rsi) + (rsi > 80 ? ': very hot, may pause or dip' : rsi > 70 ? ': strong, getting hot' : rsi >= 50 ? ': steady strength' : rsi >= 40 ? ': soft' : rsi >= 30 ? ': weak' : ': very weak / oversold'), rsi > 80 || rsi < 40 ? -1 : rsi >= 50 ? 1 : 0);
    add('h52', 0, 0, off < 0.5 ? 'At its 52-week high' : Math.round(off) + '% below its 52-week high (' + ADV.round(h52) + ')', off <= 10 ? 1 : off <= 25 ? 0 : -1);
    add('atr', 0, 0, 'Moves about ' + ap.toFixed(1) + '% a day' + (ap < 2 ? ' (calm)' : ap < 4 ? '' : ' (very jumpy)'), ap < 4 ? 1 : 0);
    add('dd', 0, 0, 'Worst fall in the last year: −' + dd.toFixed(0) + '%', dd < 30 ? 1 : dd < 45 ? 0 : -1);
    /* plan: stop, target, buy range */
    var cf = ADV.cfg, sd = Math.min(Math.max(cf.atrStop * atr, c * cf.stopMin / 100), c * cf.stopMax / 100), stop = c - sd, tgt = c + cf.rr * sd;
    var trend = c > s200 && s50 > s200 ? 'up' : c < s200 && s50 < s200 ? 'down' : 'side';
    return { score: sc, parts: P, i: i, d: S.d[i], c: c, s20: S.s20[i], s50: s50, s200: s200, rsi: rsi, atr: atr, atrPct: ap, h52: h52, l52: l52, off52: off, dd: dd, r3: r3, r6: r6, r12: r12, x3: x3, x6: x6, x12: x12,
      stop: stop, stopPct: sd / c * 100, tgt: tgt, tgtPct: cf.rr * sd / c * 100, lo: c - 0.5 * atr, hi: c + 0.25 * atr, trend: trend };
  };

  /* market mood from the index: 🟢 strong / 🟡 cautious / 🔴 weak (+ VIX when given) */
  ADV.mood = function (ix, vix) {
    var i = ix.n - 1, c = ix.c[i], s50 = ix.s50[i], s200 = ix.s200[i];
    if (s200 == null) return { m: 'y', t: 'not enough history' };
    var m = c > s200 && s50 > s200 ? 'g' : c < s200 && s50 < s200 ? 'r' : 'y', bits = [];
    bits.push(c > s200 ? 'above its 200-day average' : 'below its 200-day average');
    bits.push(c > s50 ? 'above 50-day' : 'below 50-day');
    var v = vix && vix.c.length ? vix.c[vix.c.length - 1] : null;
    if (v != null) { bits.push('fear index ' + v.toFixed(1) + (v > 25 ? ' (high)' : v > 18 ? ' (a bit high)' : ' (calm)')); if (v > 25 && m === 'g') m = 'y'; }
    return { m: m, c: c, s50: s50, s200: s200, vix: v, t: bits.join(' · '), r6: ix.n > 126 ? (c / ix.c[i - 126] - 1) * 100 : null };
  };
  ADV.moodAt = function (ix, j) { if (j == null || ix.s200[j] == null) return 'y'; var c = ix.c[j]; return c > ix.s200[j] && ix.s50[j] > ix.s200[j] ? 'g' : c < ix.s200[j] && ix.s50[j] < ix.s200[j] ? 'r' : 'y'; };
  ADV.thr = function (m) { var b = ADV.cfg.buy; return m === 'r' ? b.r : m === 'y' ? b.y : b.g; };

  /* company numbers (worker f= / Screener.in) -> 3 answers: business good & growing? safe? price fair? */
  ADV.fund = function (f) {
    if (!f || f._err || !f.mcap) return null;
    var Q = [], g = f.salesG || {}, pg = f.profitG || {}, qp = f.qProfit || [], loss = qp.filter(function (x) { return x < 0; }).length;
    function q(k, s, t) { Q.push({ k: k, s: s, t: t }); }
    var s3 = g['3y'], p3 = pg['3y'], pt = pg.ttm, roe = f.roe, a1 = [], s1 = 1;
    if (s3 != null) a1.push('sales ' + (s3 >= 0 ? '+' : '') + s3 + '% a year (3 yrs)'); if (p3 != null) a1.push('profit ' + (p3 >= 0 ? '+' : '') + p3 + '% a year'); if (pt != null) a1.push('last 12 months profit ' + (pt >= 0 ? '+' : '') + pt + '%');
    if (roe != null) a1.push('ROE ' + roe + '%');
    if ((p3 != null && p3 < 0) || (pt != null && pt < -20) || (roe != null && roe < 8)) s1 = -1; else if ((s3 != null && s3 < 8) || (p3 != null && p3 < 10) || (pt != null && pt < 0) || (roe != null && roe < 12)) s1 = 0;
    q('grow', s1, (s1 > 0 ? 'Business growing well' : s1 < 0 ? (roe != null && roe < 8 ? 'Profit weak' : 'Profit falling') : 'Growth is slow or mixed') + (a1.length ? ': ' + a1.join(', ') : ''));
    var s2 = 1, a2 = [];
    if (!f.fin && f.de != null) { a2.push(f.de < 0.05 ? 'almost no debt' : 'debt ' + f.de + '× of own money'); if (f.de > 1) s2 = -1; else if (f.de > 0.5) s2 = 0; }
    if (f.fin) a2.push('bank / finance company (debt is normal)');
    if (qp.length) { a2.push(loss ? loss + ' loss quarter' + (loss > 1 ? 's' : '') + ' in the last ' + qp.length : 'profit every quarter (last ' + qp.length + ')'); if (loss >= 2) s2 = -1; else if (loss === 1 && s2 > 0) s2 = 0; }
    if (f.promChg != null && f.promChg <= -5 && f.prom > 0) { a2.push('promoters sold ' + Math.abs(f.promChg) + '% in a year'); if (s2 > 0) s2 = 0; }
    var oi = (f.cons || []).filter(function (x) { return /other income/i.test(x); })[0];
    if (oi) { a2.push('profit includes one-off other income'); if (s2 > 0) s2 = 0; }
    q('safe', s2, (s2 > 0 ? 'Safe' : s2 < 0 ? 'Risky' : 'Some risk') + (a2.length ? ': ' + a2.join(', ') : ''));
    var pe = f.pe, mp = f.medPE, s3q, t3;
    if (pe == null || pe <= 0) { s3q = -1; t3 = 'No P/E - the company made a loss'; }
    else if (mp) { var r = pe / mp; s3q = r <= 1.1 ? 1 : r <= 1.5 ? 0 : -1; t3 = (s3q > 0 ? 'Price fair' : s3q < 0 ? 'Price costly' : 'Price a bit costly') + ': P/E ' + pe + ' vs its usual ' + mp + ' (5-year middle)'; if (pe > 80 && s3q > -1) { s3q = -1; t3 = 'Price costly: P/E ' + pe + ' is very high (its usual ' + mp + ')'; } }
    else { s3q = pe <= 25 ? 1 : pe <= 45 ? 0 : -1; t3 = (s3q > 0 ? 'Price fair' : s3q < 0 ? 'Price costly' : 'Price a bit costly') + ': P/E ' + pe; }
    q('fair', s3q, t3);
    return { q: Q, bad: Q.filter(function (x) { return x.s < 0; }).length, good: Q.filter(function (x) { return x.s > 0; }).length };
  };

  /* the answer: 🟢 buy / 🟡 wait / 🔴 avoid + what to do */
  ADV.verdict = function (T, F, mood, held) {
    if (!T || T.score == null) return { v: 'na', t: 'Not enough price history yet (needs about 10 months)' };
    var m = mood || 'g', thr = ADV.thr(m), s = T.score, bad = F ? F.bad : 0, v = s >= thr && bad === 0 ? 'buy' : s < ADV.cfg.avoid || bad >= 3 ? 'avoid' : 'wait', r = ADV.round, todo, why = [];
    if (s >= thr && bad) why.push('price looks good, but the company check has a ❌');
    if (s >= ADV.cfg.buy.g && s < thr) why.push('score is good, but the market is ' + (m === 'r' ? 'weak' : 'cautious') + ', so it needs ' + thr);
    if (v === 'buy') todo = (held ? 'Can add · b' : 'B') + 'uy ' + ADV.rs(T.lo) + ' – ' + ADV.rs(T.hi) + ' · stop ' + ADV.rs(T.stop) + ' (−' + T.stopPct.toFixed(0) + '%) · target ' + ADV.rs(T.tgt) + ' (+' + T.tgtPct.toFixed(0) + '%) in up to 6 months';
    else if (v === 'wait') {
      var w = [];
      if (T.c < T.s200) w.push('it closes above ' + ADV.rs(T.s200) + ' (200-day)'); else if (T.c < T.s50) w.push('it closes above ' + ADV.rs(T.s50) + ' (50-day)');
      if (T.rsi > 75) w.push('a dip to about ' + ADV.rs(T.s20) + ' (it is too hot now)');
      if (F && F.q[0].s < 0) w.push('the next results show profit growth');
      if (!w.length) w.push('the score reaches ' + thr + ' (now ' + s + ')');
      todo = (held ? "Hold, don't add" : "Don't buy yet") + ' · wait till ' + w.join(' and ') + ' · stop ' + ADV.rs(T.stop);
    } else todo = held ? "Don't add · weak now · protect it: sell if it closes below " + ADV.rs(T.stop) + (T.c < T.s200 ? ' · it turns healthy again above ' + ADV.rs(T.s200) + ' (200-day)' : '') : "Don't buy · weak now" + (T.c < T.s200 ? ' · look again when it closes above ' + ADV.rs(T.s200) + ' (200-day)' : '');
    return { v: v, s: s, thr: thr, todo: todo, why: why };
  };
  ADV.label = { buy: '🟢 GOOD TO BUY NOW', wait: '🟡 WAIT', avoid: '🔴 AVOID', na: '⚪ NOT ENOUGH DATA' };
  ADV.datePos = function (S) { var o = {}; for (var i = 0; i < S.n; i++) o[S.d[i]] = i; return o; };

  if (typeof module !== 'undefined' && module.exports) module.exports = ADV; else G.ADV = ADV;
})(typeof window !== 'undefined' ? window : this);
